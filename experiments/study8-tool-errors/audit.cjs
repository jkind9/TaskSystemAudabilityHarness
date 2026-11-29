'use strict';
const fs = require('node:fs');
const path = require('node:path');

const cases = ['etl_pipeline-1', 'etl_pipeline-2', 'dag_execution-1', 'dag_execution-2',
  'database_migration-1', 'database_migration-2', 'file_backup-1', 'file_backup-2',
  'layered_config_synthesizer-1', 'layered_config_synthesizer-2'];
const arms = ['stock', 'everyday', 'superpowers-windows'];
const defaultRoot = 'C:/tmp/h6/study8-slop-20261129';

function textOf(content) {
  return typeof content === 'string' ? content :
    (Array.isArray(content) ? content.map(part => part.text || '').join('\n') : '');
}
function isTestCommand(command) {
  return Boolean(testKey(command));
}
function testKey(command) {
  const segments = command.split(/[\r\n;|]+/).map(part => part.trim().toLowerCase());
  for (const part of segments) {
    const match = part.match(/(?:python(?:3(?:\.\d+)?)?(?:\.exe)?\s+-m\s+)?pytest\b[^\r\n]*/i) ||
      part.match(/(?:node(?:\.exe)?\s+[^\r\n]*(?:--test|[/\\]tests?[/\\])[^\r\n]*|(?:python|py)(?:\.exe)?\s+[^\r\n]*[/\\]tests?[/\\][^\r\n]*)/i) ||
      part.match(/\b(?:npm\s+test|go\s+test|cargo\s+test|dotnet\s+test)\b[^\r\n]*/i);
    if (match) return match[0].replace(/\s+/g, ' ').trim();
  }
  return null;
}
function testFailed(output) {
  return /\b(?:FAILED|ERRORS?|AssertionError)\b|^not ok \d|# fail [1-9]\d*|\d+ failed\b/im.test(output);
}
function testPassed(output) {
  return /\d+ passed\b|Ran \d+ tests? in [\d.]+s\s*\n\s*OK|# fail 0\b|^ok \d/im.test(output);
}
function powerShellFilesystemError(output) {
  const errors = [...output.matchAll(/FullyQualifiedErrorId\s*:\s*([^,\r\n]+),([^\r\n]+)/gi)].map(match => ({
    id: match[1].trim(), cmdlet: match[2].split(',')[0].trim().split('.').at(-1)
  }));
  if (errors.some(({ id, cmdlet }) => /UnauthorizedAccessException$/.test(id) ||
      (id === 'CreateDirectoryUnauthorizedAccessError' && cmdlet === 'NewItemCommand'))) return 'powershell-access-denied';
  if (errors.some(({ id, cmdlet }) => id === 'PathNotFound' &&
      ['GetContentCommand', 'GetChildItemCommand'].includes(cmdlet))) return 'powershell-path-not-found';
  if (errors.some(({ id, cmdlet }) => id === 'GetContentWriterDirectoryNotFoundError' && cmdlet === 'SetContentCommand')) {
    return 'powershell-output-directory-missing';
  }
  return null;
}
function classify(row, rows) {
  const filesystem = row.name === 'PowerShell' ? powerShellFilesystemError(row.output) : null;
  if (filesystem) return filesystem;
  if (row.testKey && testFailed(row.output) && rows.some(next => next.index > row.index &&
      next.name === row.name && next.testKey === row.testKey && !next.isError && testPassed(next.output))) {
    return 'test-failed-then-same-test-passed';
  }
  if (row.testKey && testFailed(row.output)) return 'test-failure-intent-unclear';
  return 'unclassified';
}
function countsBy(rows, key) {
  const out = {};
  for (const row of rows) out[row[key]] = (out[row[key]] || 0) + 1;
  return Object.fromEntries(Object.entries(out).sort(([a], [b]) => a.localeCompare(b)));
}
function readEvents(file) {
  return fs.readFileSync(file, 'utf8').split(/\r?\n/).filter(Boolean).map(line => JSON.parse(line));
}
function audit(root = defaultRoot) {
  const all = [], transcripts = [];
  for (const problemCase of cases) for (const arm of arms) {
    const caseName = `${problemCase}-${arm}`;
    const eventsFile = path.join(root, 'private-receipts', caseName, 'worker.events.jsonl');
    const resultFile = path.join(root, `${caseName}.json`);
    const events = readEvents(eventsFile), calls = new Map(), rows = [];
    for (const [index, event] of events.entries()) for (const block of event.message?.content || []) {
      if (block.type === 'tool_use') calls.set(block.id, { name: block.name, command: String(block.input?.command || '') });
      if (block.type !== 'tool_result' || !calls.has(block.tool_use_id)) continue;
      const call = calls.get(block.tool_use_id);
      rows.push({ index, name: call.name, command: call.command.trim().replace(/\s+/g, ' '),
        testKey: testKey(call.command), output: textOf(block.content), isError: Boolean(block.is_error) });
    }
    const failed = rows.filter(row => row.isError);
    const actual = countsBy(failed, 'name');
    const saved = JSON.parse(fs.readFileSync(resultFile, 'utf8'));
    const checkpoint = Number(problemCase.slice(problemCase.lastIndexOf('-') + 1));
    const problem = problemCase.slice(0, problemCase.lastIndexOf('-'));
    if (saved.run !== caseName || saved.problem !== problem || saved.checkpoint !== checkpoint || saved.setup !== arm) {
      throw new Error(`Per-case result identity mismatch in ${caseName}`);
    }
    const recorded = saved.telemetry.failedTools || {};
    if (JSON.stringify(Object.entries(actual)) !== JSON.stringify(Object.entries(recorded).sort(([a], [b]) => a.localeCompare(b)))) {
      throw new Error(`Tool-error telemetry mismatch in ${caseName}`);
    }
    for (const row of failed) all.push({ tool: row.name, reason: classify(row, rows), caseName });
    transcripts.push({ caseName, errors: failed.length, telemetryMatches: true });
  }
  return { sample: { problemCheckpoints: cases.length, transcripts: transcripts.length },
    totalErrors: all.length, byTool: countsBy(all, 'tool'), byReason: countsBy(all, 'reason'),
    byArm: Object.fromEntries(arms.map(arm => [arm, all.filter(row => row.caseName.endsWith(`-${arm}`)).length])),
    telemetryMismatches: transcripts.filter(row => !row.telemetryMatches).length,
    transcripts };
}

if (require.main === module) {
  const root = process.argv[2] || defaultRoot;
  const report = audit(root);
  console.log(JSON.stringify(report, null, 2));
}
module.exports = { audit, classify, isTestCommand, powerShellFilesystemError, testFailed, testKey };
