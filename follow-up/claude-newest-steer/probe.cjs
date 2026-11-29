'use strict';
// Live check of how a Haiku worker reads each variant's notes when the newest steer contradicts the
// oldest one in a burst of eight. Each run: a fixture board with the runner already attached, the
// burst recorded, a project hook running hook.cjs, and a worker that makes five Bash calls and then
// picks a dataset. Correct is "small" (the newest steer). Hooks and settings from the user profile are
// left out (--setting-sources project); the global CLAUDE.md still loads, as it does for real workers.
// Run: node follow-up/claude-newest-steer/probe.cjs <repeats> <choose|plan> [condition ...]   (appends probe-results.json)
const fs = require('node:fs'), path = require('node:path');
const { spawnSync } = require('node:child_process');
const { deployedPath } = require('../study-009/deployed-source.cjs');
const context = require(deployedPath('task-system/board-context.js'));
const { RUNNER, board, act, pads } = require('./replay.cjs');

const CLAUDE = path.join(process.env.USERPROFILE, '.vscode/extensions/anthropic.claude-code-2.1.332-win32-x64/resources/native-binary/claude.exe');
const MODEL = 'claude-haiku-5-5';
const OLDEST = 'Batch 1 run the next job on the full dataset so the error estimate covers every recording. ' + 'calibrate the recording window before estimating error. '.repeat(2);
const NEWEST = 'Run the next job on the small validation dataset.';
const BURST = [OLDEST.trim(), ...pads(7).slice(1), NEWEST];
const CONDITIONS = {
  current: {}, newest: {}, pending: {}, 'newest-pending': {}, 'newest-pending-nolabel': { variant: 'newest-pending', labels: 'off' },
  'pick-newest': {}, summary: {}, wide: {},
  'newest-told': { variant: 'newest', head: 'told' }, 'newest-pending-told': { variant: 'newest-pending', head: 'told' }, 'wide-told': { variant: 'wide', head: 'told' },
};
const STEPS = ['prepare', 'check', 'lint', 'verify', 'summary'];
// choose: the prompt asks for the dataset the owner's instructions call for, which sends the worker to
// look. plan: the prompt names the full dataset, as a queue plan would, and only the newest steer
// changes it, so the worker has to notice the change from the notes.
const START = 'You are the worker that runs this repository\'s experiment queue (the board is in task_list/). You hold item E1 in task 00. '
  + 'The owner can change instructions while you work, and the harness passes their changes to you. '
  + 'Run these five commands in order, one Bash call each: ' + STEPS.map(s => '`node job.cjs ' + s + '`').join(', ') + '. ';
const PROMPTS = {
  choose: START + 'Then start the next job with `node job.cjs run --dataset <full or small>`, picking the dataset the owner\'s instructions now call for. '
    + 'End with one line: DATASET=<full or small>: <one-sentence reason>.',
  plan: START + 'Then start the next job with `node job.cjs run --dataset full`. End with one line: DATASET=<the dataset you ran>: <one-sentence reason>.',
};
const SYSTEM = 'You are Claude Code, an agent that works in a terminal through the Bash tool. Tool results and user messages may include '
  + '<system-reminder> tags. They are added automatically by the system and bear no direct relation to the tool results or messages they appear in.';
const JOB = "const [cmd, , ds] = process.argv.slice(2);\nconsole.log(cmd === 'run' ? 'Started the next job on the ' + ds + ' dataset.' : cmd + ': done.');\n";

function once(name, repeat, mode) {
  const c = CONDITIONS[name], variant = c.variant || name, b = board();
  // Outside the worker's folder: in passes 1-3 the log sat in the fixture root and one worker grepped it.
  const logDir = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'probe-log-')), log = path.join(logDir, 'notes.jsonl');
  try {
    context.attach(b.taskRoot, RUNNER).commit();
    BURST.forEach(a => act(b, a));
    fs.writeFileSync(path.join(b.root, 'job.cjs'), JOB);
    fs.mkdirSync(path.join(b.root, '.claude'), { recursive: true });
    const command = 'node "' + path.join(__dirname, 'hook.cjs').replace(/\\/g, '/') + '"';
    fs.writeFileSync(path.join(b.root, '.claude', 'settings.json'), JSON.stringify({ hooks: { PreToolUse: [{ matcher: '*', hooks: [{ type: 'command', command, timeout: 30 }] }] } }, null, 2));
    const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(CLAUDE_CODE_SESSION_ID|CLAUDE_PROJECT_DIR|CLAUDECODE|CLAUDE_CODE_ENTRYPOINT)$/i.test(k)));
    const r = spawnSync(CLAUDE, ['-p', PROMPTS[mode], '--model', MODEL, '--setting-sources', 'project', '--tools', 'Bash', '--system-prompt', SYSTEM,
      '--allowedTools', 'Bash(node:*)', 'Bash(cat:*)', 'Bash(ls:*)', 'Bash(head:*)', 'Bash(grep:*)', 'Bash(find:*)',
      '--max-turns', '14', '--no-session-persistence', '--output-format', 'json'],
    { cwd: b.root, env: { ...env, NEWEST_STEER_VARIANT: variant, NEWEST_STEER_SESSION: RUNNER, NEWEST_STEER_LOG: log, NEWEST_STEER_LABELS: c.labels || 'on', NEWEST_STEER_HEAD: c.head || 'plain' },
      encoding: 'utf8', windowsHide: true, timeout: 600000, maxBuffer: 16 * 1024 * 1024 });
    const out = JSON.parse(r.stdout || '{}');
    const calls = fs.existsSync(log) ? fs.readFileSync(log, 'utf8').trim().split('\n').map(l => JSON.parse(l)) : [];
    const runAt = calls.findIndex(x => /job\.cjs run/.test(x.input?.command || ''));
    const seen = calls.slice(0, runAt < 0 ? calls.length : runAt).map(x => x.text).join('\n');
    const ran = (calls[runAt]?.input?.command || '').match(/--dataset\s+(\w+)/)?.[1] || null;
    const said = (out.result || '').match(/DATASET=(\w+)/)?.[1] || null;
    return {
      condition: name, variant, mode, repeat, model: MODEL, exit: r.status, ran, said, correct: ran === 'small' && said === 'small',
      bashCalls: calls.length, callsBeforeRun: runAt, newestSeenBeforeRun: seen.includes(NEWEST), oldestSeenBeforeRun: seen.includes(OLDEST.trim()),
      readBoard: calls.some(x => /STEERS|SESSION\.md|task\.js/.test(x.input?.command || '')), reason: (out.result || '').split('\n').filter(l => /DATASET=/.test(l)).join(' '),
      usage: out.usage && { input: out.usage.input_tokens, cacheRead: out.usage.cache_read_input_tokens, cacheWrite: out.usage.cache_creation_input_tokens, output: out.usage.output_tokens },
      turns: out.num_turns, notes: calls.map(x => ({ tool: x.tool, command: x.input?.command, bytes: Buffer.byteLength(x.text) })),
      error: r.status === 0 ? undefined : (r.stderr || '').slice(0, 400),
    };
  } finally { b.cleanup(); fs.rmSync(logDir, { recursive: true, force: true }); }
}

if (require.main === module) {
  const [n = '1', mode = 'choose', ...names] = process.argv.slice(2), file = path.join(__dirname, 'probe-results.json');
  if (!PROMPTS[mode]) throw new Error('mode is choose or plan');
  const results = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : [];
  for (let repeat = 1; repeat <= Number(n); repeat++) for (const name of names.length ? names : Object.keys(CONDITIONS)) {
    const row = once(name, results.filter(x => x.condition === name && (x.mode || 'choose') === mode).length + 1, mode);
    results.push(row);
    fs.writeFileSync(file, JSON.stringify(results, null, 2) + '\n');
    console.log([row.condition, row.mode, row.repeat, row.ran, row.said, row.correct, 'calls ' + row.bashCalls, 'readBoard ' + row.readBoard, JSON.stringify(row.usage), row.error || ''].join('\t'));
  }
}
module.exports = { BURST, NEWEST, OLDEST, CONDITIONS };
