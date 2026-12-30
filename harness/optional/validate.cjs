'use strict';
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const assert = require('node:assert/strict');
const { isDeepStrictEqual } = require('node:util');
const { spawnSync } = require('node:child_process');
const { root, revisionOf, hookSettings, instructionTexts, isClaudeInstructionFile, POLICY, CODEX_DOC_LIMIT } = require('../tools/render.cjs');
const { editsFromPatch } = require('../tools/patch.cjs');
const { inputsFor } = require('../tools/dispatch.cjs');
const results = [];
const fixture = fs.mkdtempSync(path.join(os.tmpdir(), 'shared-harness-test-'));
function check(name, fn) { fn(); results.push({ name, pass: true }); }
function write(relative, text) { const f = path.join(fixture, relative); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, text); }
function run(provider, event, tool_name, tool_input, extra = {}) {
  // Session ids are unique per validator run, so per-session dispatcher state never carries over.
  return spawnSync(process.execPath, [path.join(root, 'tools/dispatch.cjs'), provider, event], { input: JSON.stringify({ cwd: fixture, session_id: 'harness-validation-' + provider + '-' + path.basename(fixture), hook_event_name: event, tool_name, tool_input, ...extra }), encoding: 'utf8', cwd: fixture, timeout: 60000, windowsHide: true });
}
const hookLines = text => text.split('\n').filter(l => l.startsWith('[Hook]')).join('\n');
// Codex ignores exit 2 (probed on 0.162.0-alpha.17.2); it only enforces a refusal sent as stdout JSON.
function codexRefusal(result, event) {
  assert.equal(result.status, 0, result.stderr);
  const out = JSON.parse(result.stdout);
  const reason = event === 'Stop' ? (assert.equal(out.decision, 'block'), out.reason) :
    (assert.equal(out.hookSpecificOutput.hookEventName, 'PreToolUse'), assert.equal(out.hookSpecificOutput.permissionDecision, 'deny'), out.hookSpecificOutput.permissionDecisionReason);
  assert(reason && reason.trim(), 'Codex refusal needs a non-empty reason');
  return reason;
}
// The dispatcher gives Codex the full path of this copy's task program and leaves Claude's as written.
const codexWording = text => text.replaceAll('"$HOME/.claude/task-system/task.js"', '"' + path.join(root, 'task-system/task.js').replace(/\\/g, '/') + '"');
// A refusal sent as JSON also exits 0, so the exit code alone cannot show that a write was allowed.
function refusedAsJson(result) { const out = JSON.parse(result.stdout); return out.decision === 'block' || out.hookSpecificOutput?.permissionDecision === 'deny'; }
function sameDecision(name, event, claudeInput, codexInput, expected) {
  check(name, () => {
    const a = run('claude', event, claudeInput.tool_name, claudeInput.tool_input);
    const b = run('codex', event, codexInput.tool_name, codexInput.tool_input);
    assert.equal(a.status, expected, a.stderr);
    if (expected === 2) assert.equal(hookLines(codexRefusal(b, event)), codexWording(hookLines(a.stderr)));
    if (expected === 0) { assert.equal(b.status, 0, b.stderr); for (const result of [a, b]) assert(!refusedAsJson(result), result.stdout); }
  });
}
function stop(message) { console.error(message); process.exit(1); }
function installRecord() {
  const file = path.join(root, 'installation.json');
  if (!fs.existsSync(file)) stop('There is no install record at ' + file + ', so no home was checked. Run node tools/install.cjs first.');
  let record;
  try { record = JSON.parse(fs.readFileSync(file, 'utf8')); } catch { /* reported below */ }
  if (typeof record?.home !== 'string' || !Array.isArray(record.instructions)) stop('The install record at ' + file + ' is damaged, so no home was checked.');
  return record;
}
// The installer renders the copy it runs from, and an installed home links to this copy's rendered files.
function scratchCopy() {
  const skipped = ['.git', 'state', 'task_list', 'installation.json', 'validation.json'].map(name => path.join(root, name));
  const copy = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'harness-copy-')), 'harness');
  fs.cpSync(root, copy, { recursive: true, filter: source => !skipped.includes(source) });
  return copy;
}
function installedJson(home, relative, gaps) {
  try { return JSON.parse(fs.readFileSync(path.join(home, relative), 'utf8')); }
  catch (error) { gaps.push(relative + ' cannot be read: ' + error.message); return {}; }
}
// The user's own hooks may sit beside these, so look for each hook and do not compare whole files.
// Codex runs a hook listed twice two times. Claude promises one run only for copies in separate settings files.
function hookGaps(file, provider, installed = {}) {
  const gaps = [];
  for (const [event, [wanted]] of Object.entries(hookSettings(provider).hooks)) {
    const groups = installed[event] || [], [hook] = wanted.hooks;
    const found = groups.some(group => group.matcher === wanted.matcher && group.hooks?.some(own => isDeepStrictEqual(own, hook)));
    if (!found) gaps.push(file + ' has no ' + event + ' hook that runs ' + hook.command);
    const harnessHook = new RegExp('[\\\\/]tools[\\\\/]dispatch\\.cjs"? ' + provider + ' ' + event + '$');
    const runs = groups.flatMap(group => group.hooks || []).filter(own => harnessHook.test(own.command)).length;
    if (runs > 1) gaps.push(file + ' runs the harness ' + runs + ' times on ' + event);
  }
  return gaps;
}
// Below the first table header the key would belong to that table.
function codexDocLimit(home) {
  const file = path.join(home, '.codex/config.toml');
  const topLevel = fs.existsSync(file) ? fs.readFileSync(file, 'utf8').split(/^\s*\[/m)[0] : '';
  return Number(topLevel.match(/^\s*["']?project_doc_max_bytes["']?\s*=\s*([\d_]+)/m)?.[1].replaceAll('_', '') || 0);
}
/** What an installed home lacks, in words. Reads only. */
function installedGaps({ home, instructions }) {
  const gaps = [], policyEnv = JSON.parse(fs.readFileSync(path.join(root, POLICY), 'utf8')).env;
  const settings = installedJson(home, '.claude/settings.json', gaps);
  gaps.push(...hookGaps('.claude/settings.json', 'claude', settings.hooks));
  if (settings.disableAllHooks) gaps.push('.claude/settings.json turns every hook off with disableAllHooks');
  for (const [key, value] of Object.entries(policyEnv)) {
    if (settings.env?.[key] !== value) gaps.push('.claude/settings.json env does not set ' + key + ' to ' + value);
  }
  gaps.push(...hookGaps('.codex/hooks.json', 'codex', installedJson(home, '.codex/hooks.json', gaps).hooks));
  if (codexDocLimit(home) < CODEX_DOC_LIMIT) gaps.push('.codex/config.toml does not set project_doc_max_bytes to at least ' + CODEX_DOC_LIMIT);
  const texts = instructionTexts();
  for (const file of instructions) {
    const text = isClaudeInstructionFile(file) ? texts.claude : texts.codex;
    if (!fs.existsSync(file) || fs.readFileSync(file, 'utf8') !== text) gaps.push(file + ' does not hold the current instructions');
  }
  return gaps;
}
const install = installRecord();
// Nothing here may write to the installed home. render() would, and would repair the faults this looks for.
try {
  check('Both clients are connected to this copy', () => {
    const gaps = installedGaps(install);
    assert(!gaps.length, 'Run node tools/install.cjs to reconnect. Not connected:\n- ' + gaps.join('\n- '));
    assert(!fs.existsSync(path.join(install.home, '.claude', 'AGENTS.md')), 'duplicate ~/.claude/AGENTS.md');
  });
  check('Both homes share tools and keep Codex approvals separate', () => {
    for (const dir of ['scripts', 'task-system']) for (const provider of ['claude', 'codex']) assert.equal(fs.realpathSync(path.join(install.home, '.' + provider, dir)).toLowerCase(), fs.realpathSync(path.join(root, dir)).toLowerCase());
    const rules = path.join(install.home, '.codex', 'rules');
    if (fs.existsSync(rules)) assert.notEqual(fs.realpathSync(rules).toLowerCase(), path.join(root, 'rules').toLowerCase());
    const claudeRules = path.join(install.home, '.claude', 'rules');
    if (fs.existsSync(claudeRules)) assert.notEqual(fs.realpathSync(claudeRules).toLowerCase(), path.join(root, 'rules').toLowerCase());
  });
  const policy = JSON.parse(fs.readFileSync(path.join(root, 'core', 'policy.json'), 'utf8'));
  check('All hook scripts and nested targets exist and JavaScript parses', () => {
    const targets = new Set();
    for (const hook of policy.hooks) {
      assert(!hook.matcher?.includes('tool =='));
      for (const arg of hook.args || []) if (/^scripts\/.*\.(js|sh)$/.test(arg)) targets.add(arg);
    }
    for (const relative of targets) {
      const file = path.join(root, relative); assert(fs.existsSync(file), relative);
      if (file.endsWith('.js')) { const p = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8', windowsHide: true }); assert.equal(p.status, 0, p.stderr); }
    }
  });
  check('Core policy includes the task and board hooks and at most 100 instruction lines', () => {
    const lean = JSON.parse(fs.readFileSync(path.join(root, 'core/policy.json'), 'utf8'));
    assert.deepEqual(lean.hooks.map(h => h.id), ['task-gate', 'file-size-gate', 'queue-ask-gate',
      'result-capture', 'lean-stop-gate', 'board-changes', 'board-changes-turn', 'lean-session-note']);
    assert.equal(lean.env.ECC_TASK_FLOW, 'lean');
    for (const hook of lean.hooks) {
      const p = spawnSync(process.execPath, ['--check', path.join(root, hook.args[1])], { encoding: 'utf8', windowsHide: true });
      assert.equal(p.status, 0, hook.args[1] + ': ' + p.stderr);
    }
    assert(fs.readFileSync(path.join(root, 'core/AGENTS.md'), 'utf8').trimEnd().split('\n').length <= 100, 'core/AGENTS.md over 100 lines');
    assert(fs.readFileSync(path.join(root, 'core/task-template.md'), 'utf8').trimEnd().split('\n').length <= 32, 'task template over about 30 lines');
  });
  check('Native hook adapters have identical event registrations', () => {
    const a = hookSettings('claude'), b = hookSettings('codex');
    assert.deepEqual(Object.keys(a.hooks), Object.keys(b.hooks));
    for (const [provider, config] of [['claude', a], ['codex', b]]) for (const groups of Object.values(config.hooks)) for (const group of groups) for (const handler of group.hooks) handler.command = handler.command.replace(' ' + provider + ' ', ' PROVIDER ');
    assert.deepEqual(a, b);
  });
  const git = (...args) => { const p = spawnSync('git', args, { cwd: fixture, encoding: 'utf8', windowsHide: true }); assert.equal(p.status, 0, p.stderr); };
  git('init'); write('README.md', 'fixture\n'); git('add', 'README.md'); git('-c', 'user.name=Harness Test', '-c', 'user.email=harness-test@example.invalid', 'commit', '-m', 'fixture');
  // The gate counts the files a session sent through it, so the first write goes through it too.
  const first = 'module.exports = 1;\n';
  sameDecision('Task scope allows the first code file with no task in both runtimes', 'PreToolUse',
    { tool_name: 'Write', tool_input: { file_path: path.join(fixture, 'first.js'), content: first } },
    { tool_name: 'apply_patch', tool_input: { command: '*** Begin Patch\n*** Add File: first.js\n+' + first + '*** End Patch' } }, 0);
  write('first.js', first);
  const edit = { tool_name: 'Write', tool_input: { file_path: path.join(fixture, 'second.js'), content: 'module.exports = 2;\n' } };
  const patch = { tool_name: 'apply_patch', tool_input: { command: '*** Begin Patch\n*** Add File: second.js\n+module.exports = 2;\n*** End Patch' } };
  sameDecision('Task scope denies a second code file with no active task in both runtimes', 'PreToolUse', edit, patch, 2);
  write('task_list/open/1-harness.md', '---\nid: 1\nstatus: in_progress\nfiles:\n  - second.js\ndocs: []\n---\n# Test\n\n## Receipts\n\n(fill in)\n');
  sameDecision('Task scope allows the declared file in both runtimes', 'PreToolUse', edit, patch, 0);
  check('A Codex patch the checker cannot rebuild is allowed when declared and refused by scope when not', () => {
    const stale = file => ({ command: '*** Begin Patch\n*** Update File: ' + file + '\n@@\n-no such line\n+x\n*** End Patch' });
    const allowed = run('codex', 'PreToolUse', 'apply_patch', stale('second.js'));
    assert.equal(allowed.status, 0, allowed.stderr); assert.doesNotMatch(allowed.stdout, /deny/);
    // A file that does not exist yet would join the one open task.
    write('third.js', 'module.exports = 3;\n');
    assert.match(codexRefusal(run('codex', 'PreToolUse', 'apply_patch', stale('third.js')), 'PreToolUse'), /TASK GATE/);
  });
  sameDecision('An open task refuses the end of a session in both runtimes', 'Stop', { tool_name: '', tool_input: {} }, { tool_name: '', tool_input: {} }, 2);
  check('End-of-session gate refuses once per reminder, then allows every later stop with the same one, both runtimes', () => {
    for (const provider of ['claude', 'codex']) {
      const session = { session_id: 'stop-cap-' + provider + '-' + path.basename(fixture) };
      const refused = result => provider === 'claude' ? result.status === 2 : result.status === 0 && /"decision":"block"/.test(result.stdout);
      const outcomes = [1, 2, 3, 4, 5].map(() => refused(run(provider, 'Stop', '', {}, session)));
      assert.deepEqual(outcomes, [true, false, false, false, false], provider + ': refuse once, then allow the same reminder');
    }
  });
  write('task_list/open/1-harness.md', '---\nid: 1\nstatus: in_progress\nfiles:\n  - huge.js\ndocs: []\n---\n# Test\n');
  const huge = 'module.exports = 1;\n'.repeat(802);
  check('Both clients warn about oversized files and allow the declared edit', () => {
    const claude = run('claude', 'PreToolUse', 'Write', { file_path: path.join(fixture, 'huge.js'), content: huge });
    const lines = huge.trimEnd().split('\n').map(line => '+' + line).join('\n');
    const command = '*** Begin Patch\n*** Add File: huge.js\n' + lines + '\n*** End Patch';
    const codex = run('codex', 'PreToolUse', 'apply_patch', { command });
    for (const result of [claude, codex]) {
      assert.equal(result.status, 0, result.stderr);
      assert.match(result.stderr, /Warning: huge\.js would have 802 lines/);
      assert.notEqual(JSON.parse(result.stdout).hookSpecificOutput?.permissionDecision, 'deny');
    }
  });
  check('Multi-file patch cannot use the single-file task escape', () => {
    const clean = fs.mkdtempSync(path.join(os.tmpdir(), 'harness-multi-'));
    const p = spawnSync('git', ['init', clean], { encoding: 'utf8', windowsHide: true }); assert.equal(p.status, 0);
    const result = spawnSync(process.execPath, [path.join(root, 'tools/dispatch.cjs'), 'codex', 'PreToolUse'], { input: JSON.stringify({ cwd: clean, tool_name: 'apply_patch', tool_input: { command: '*** Begin Patch\n*** Add File: one.js\n+x\n*** Add File: two.js\n+y\n*** End Patch' } }), encoding: 'utf8', windowsHide: true });
    codexRefusal(result, 'PreToolUse');
  });
  check('A repository nested in a folder with its own board leaves that board untouched', () => {
    const outer = fs.mkdtempSync(path.join(os.tmpdir(), 'harness-nested-'));
    const outerTask = path.join(outer, 'task_list/open/01_outer.md');
    fs.mkdirSync(path.dirname(outerTask), { recursive: true });
    fs.writeFileSync(outerTask, '---\nid: "01"\nstatus: in_progress\nfiles:\n  - repo/**\n---\n# Outer\n');
    const inner = path.join(outer, 'repo');
    assert.equal(spawnSync('git', ['init', '-q', inner], { encoding: 'utf8', windowsHide: true }).status, 0);
    fs.writeFileSync(path.join(inner, 'one.js'), '1\n');
    const before = fs.readdirSync(path.join(outer, 'task_list'), { recursive: true }).join('|') + fs.readFileSync(outerTask, 'utf8');
    // The task gate must not count the outer folder's in_progress task for the inner repository.
    const gate = spawnSync(process.execPath, [path.join(root, 'tools/dispatch.cjs'), 'claude', 'PreToolUse'], { input: JSON.stringify({ cwd: inner, tool_name: 'Write', tool_input: { file_path: path.join(inner, 'two.js'), content: '2\n' } }), encoding: 'utf8', cwd: inner, windowsHide: true });
    assert.equal(gate.status, 2, 'second code file with no task in the inner repository is refused');
    const made = spawnSync(process.execPath, [path.join(root, 'task-system/task.js'), 'begin', 'Inner task', '--files', 'two.js'], { cwd: inner, encoding: 'utf8', windowsHide: true, env: { ...process.env, CLAUDE_PROJECT_DIR: '' } });
    assert.equal(made.status, 0, made.stderr);
    assert(fs.existsSync(path.join(inner, 'task_list/open')), 'board created at the inner repository top');
    assert.equal(fs.readdirSync(path.join(outer, 'task_list'), { recursive: true }).join('|') + fs.readFileSync(outerTask, 'utf8'), before);
  });
  // v2 wires no shell hook (v1's documentation policy is not installed), so shell writes pass alike.
  check('Claude PowerShell tool writes pass like Bash under v2', () => {
    assert.equal(run('claude', 'PreToolUse', 'PowerShell', { command: 'echo hello > notes.md' }).status, 0);
    assert.equal(run('claude', 'PreToolUse', 'Bash', { command: 'echo hello > notes.md' }).status, 0);
  });
  check('Patch update reconstruction checks resulting content', () => {
    write('update.js', 'const a = 1;\nconst b = 2;\n');
    const edits = editsFromPatch('*** Begin Patch\n*** Update File: update.js\n@@\n const a = 1;\n-const b = 2;\n+const b = 3;\n*** End Patch', fixture);
    assert.equal(edits[0].tool_input.content, 'const a = 1;\nconst b = 3;\n');
  });
  check('Patch matching uses full lines, EOF and insertion-only hunks', () => {
    for (const [old, body, expected] of [
      ['abc\nbc\n', '@@\n-bc\n+ZZ', 'abc\nZZ\n'],
      ['same\nmiddle\nsame\n', '@@\n-same\n+changed\n*** End of File', 'same\nmiddle\nchanged\n'],
      ['first\n', '@@\n+last', 'first\nlast\n'],
      ['  first  \n', '@@\n-first\n+last', 'last\n'],
    ]) { write('match.js', old); assert.equal(editsFromPatch('*** Begin Patch\n*** Update File: match.js\n' + body + '\n*** End Patch', fixture)[0].tool_input.content, expected); }
  });
  check('Codex shell inputs normalize to the same Bash hook input', () => {
    const input = inputsFor({ tool_name: 'exec_command', tool_input: { cmd: 'echo hello' }, cwd: fixture })[0];
    assert.equal(input.tool_name, 'Bash'); assert.equal(input.tool_input.command, 'echo hello');
  });
  sameDecision('Shell writes pass in both runtimes under v2', 'PreToolUse', { tool_name: 'Bash', tool_input: { command: 'echo x > notes.md' } }, { tool_name: 'exec_command', tool_input: { cmd: 'echo x > notes.md' } }, 0);
  check('Post-edit rename inspection includes the destination', () => {
    write('destination.js', 'new\n');
    const list = inputsFor({ hook_event_name: 'PostToolUse', tool_name: 'apply_patch', cwd: fixture, tool_input: { command: '*** Begin Patch\n*** Update File: origin.js\n*** Move to: destination.js\n@@\n-old\n+new\n*** End Patch' } });
    assert.equal(list.find(i => i.tool_input.file_path.endsWith('destination.js')).tool_input.content, 'new\n');
  });
  const copy = scratchCopy(), installer = path.join(copy, 'tools/install.cjs');
  check('Fresh-home install failure rolls back new bindings', () => {
    const home = fs.mkdtempSync(path.join(os.tmpdir(), 'harness-install-'));
    fs.mkdirSync(path.join(home, '.claude')); fs.writeFileSync(path.join(home, '.claude/settings.json'), '{ invalid');
    const result = spawnSync(process.execPath, [installer, home, path.join(home, 'install.json')], { encoding: 'utf8', windowsHide: true });
    assert.notEqual(result.status, 0);
    for (const provider of ['claude', 'codex']) for (const dir of ['skills', 'rules', 'scripts', 'agents', 'task-system']) assert(!fs.existsSync(path.join(home, '.' + provider, dir)), provider + '/' + dir);
    assert.equal(fs.readFileSync(path.join(home, '.claude/settings.json'), 'utf8'), '{ invalid');
  });
  check('Root Codex document limit replaces a final key without a newline', () => {
    const home = fs.mkdtempSync(path.join(os.tmpdir(), 'harness-config-'));
    fs.mkdirSync(path.join(home, '.codex')); fs.writeFileSync(path.join(home, '.codex/config.toml'), 'project_doc_max_bytes = 32768');
    const result = spawnSync(process.execPath, [installer, home, path.join(home, 'install.json')], { encoding: 'utf8', windowsHide: true });
    assert.equal(result.status, 0, result.stderr);
    const config = fs.readFileSync(path.join(home, '.codex/config.toml'), 'utf8');
    assert.equal((config.match(/project_doc_max_bytes/g) || []).length, 1); assert.match(config, /131072/);
  });
  fs.rmSync(path.dirname(copy), { recursive: true, force: true });
  check('Unsupported patches fail visibly', () => {
    const p = run('codex', 'PreToolUse', 'apply_patch', { command: 'unrecognised format' }); assert.match(codexRefusal(p, 'PreToolUse'), /Unsupported patch/);
  });
  const revision = revisionOf(instructionTexts());
  const report = { status: 'pass', revision, fixture, checks: results };
  fs.writeFileSync(path.join(root, 'validation.json'), JSON.stringify(report, null, 2) + '\n');
  console.log(JSON.stringify({ status: 'pass', checks: results.length, ...revision }));
} catch (error) { console.error(error); process.exitCode = 1; }
