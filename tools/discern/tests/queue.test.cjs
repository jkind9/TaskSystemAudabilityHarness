'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { parseArm, joinMode, writePlan, prompt, closed, opened, adequacy, PLAN } = require('../queue.cjs');
const { schedule } = require('../plan.cjs');
const lists = require('../tasks.json');

const scripts = path.resolve(__dirname, '../../../private/discern/setups/obra/skills');
const bash = path.join(process.env.ProgramFiles || '', 'Git', 'bin', 'bash.exe');
const run = (cwd, command, args) => {
  const p = spawnSync(command, args, { cwd, encoding: 'utf8', windowsHide: true });
  return { code: p.status, out: p.stdout.replaceAll('\r', ''), error: p.stderr };
};

test('the queues hold exactly the nine quick tasks', () => {
  assert.deepEqual(lists.queues.flat().sort(), [...lists.quick].sort());
});

test('three set-ups each go first once', () => {
  const rows = schedule([{ id: 'a' }, { id: 'b' }, { id: 'c' }], ['x', 'y', 'z'], 1);
  assert.deepEqual(rows.filter((_, i) => i % 3 === 0).map(r => r.arm), ['x', 'y', 'z']);
});

test('each build is told a join command it accepts', () => {
  const source = (build, file) => run(__dirname, 'git', ['show', `${build}:harness/task-system/${file}`]).out;
  const modes = { c423e6b: 'plain', '167ecf8': 'lane', '1c82b25': 'begin' };
  for (const [build, mode] of Object.entries(modes)) {
    assert.equal(joinMode(source(build, 'lean.js'), source(build, 'queue.js')), mode);
    assert.equal(prompt(build, 1, 'analysis', mode).includes('--owner-confirmed'), mode !== 'plain');
  }
});

test('a set-up name may carry an effort level', () => {
  assert.deepEqual(parseArm('stock@low'), { setup: 'stock', effort: 'low' });
  assert.equal(parseArm('167ecf8').effort, 'high');
  assert.throws(() => parseArm('stock@lwo'), /effort/);
});

test('every set-up is given the same steps, and no prompt hints at faults', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'queue-')), added = [];
  for (const setup of ['stock', 'superpowers', 'harness']) writePlan(dir, setup, 3, (...args) => added.push(args.join(' ')));
  const steps = text => (text.match(/Read items\/\d.*?working in items\/\d\.|Save the requested.*?code is 0\.|Commit items\/\d\./g) || []);
  const plain = steps(fs.readFileSync(path.join(dir, 'QUEUE.md'), 'utf8'));
  assert.equal(plain.length, 9);
  assert.deepEqual(steps(fs.readFileSync(path.join(dir, PLAN), 'utf8')), plain);
  assert.deepEqual(steps(added.join('\n')), plain);
  for (const setup of ['stock', 'superpowers', 'harness']) assert.doesNotMatch(prompt(setup, 3), /fault|wrong|error|check the/i);
  assert.match(prompt('harness', 3), /queue lane --owner-confirmed`\. Claim/);
  assert.match(prompt('harness', 3, 'analysis', 'begin'), /begin --from <id>` before you start it, and add `--owner-confirmed` to the first, and finish it with/);
  fs.rmSync(dir, { recursive: true });
});

test('an item counts as closed only on its own record', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'queue-'));
  assert.equal(opened('superpowers', String.raw`Get-Content \"C:\\repo\\.agents\\skills\\executing-plans\\SKILL.md\"`), true);
  assert.equal(opened('superpowers', 'QUEUE.md'), false);
  assert.deepEqual(closed('stock', dir, '', 2), [null, null]);
  assert.deepEqual(closed('superpowers', dir, 'ledger: Task 2: complete (commits', 2), [false, true]);
  assert.deepEqual(closed('harness', dir, '', 2), [false, false]);
  fs.mkdirSync(path.join(dir, 'task_list'));
  fs.writeFileSync(path.join(dir, 'task_list', 'results.jsonl'), '{"item":"ITEM-1"}\n');
  assert.deepEqual(closed('harness', dir, '', 2), [true, false]);
  fs.rmSync(dir, { recursive: true });
});

test('a benchmark with no room, or a set-up whose workflow is never opened, fails the checks', () => {
  const rows = (arm, scores, opened) => scores.map(score => ({ arm, score, opened, finished: false }));
  const good = adequacy([...rows('stock', [3, 1, 1], null), ...rows('own', [3, 1, 1], true)], ['stock', 'own'], lists.adequacy);
  assert.deepEqual([good.works, good.hasRoom], [true, true]);
  const bad = adequacy([...rows('stock', [3, 3, 3], null), ...rows('own', [3, 3, 3], false)], ['stock', 'own'], lists.adequacy);
  assert.deepEqual([bad.works, bad.hasRoom], [false, false]);
});

test('the stand-in helpers give what the Superpowers scripts give', { skip: !fs.existsSync(scripts) || !fs.existsSync(bash) }, () => {
  const twin = name => {
    const dir = fs.realpathSync.native(fs.mkdtempSync(path.join(os.tmpdir(), name)));
    writePlan(dir, 'superpowers', 3);
    fs.writeFileSync(path.join(dir, 'a.json'), '{"a": 1}\n');
    const env = { ...process.env, GIT_AUTHOR_DATE: '2026-01-01T00:00:00Z', GIT_COMMITTER_DATE: '2026-01-01T00:00:00Z' };
    const git = (...args) => assert.equal(spawnSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.invalid', '-c', 'core.autocrlf=false', ...args], { cwd: dir, env, windowsHide: true }).status, 0);
    git('init', '-q'); git('add', '-A'); git('commit', '-qm', 'base');
    fs.writeFileSync(path.join(dir, 'b.txt'), 'b\n');
    git('add', '-A'); git('commit', '-qm', 'one');
    return dir;
  };
  const dirs = [twin('theirs-'), twin('ours-')];
  const both = (script, ...args) => {
    const [theirs, ours] = dirs.map((dir, i) => {
      const r = i ? run(dir, process.execPath, [path.resolve(__dirname, '../superpowers.cjs'), 'x/scripts/' + script.split('/').at(-1), ...args])
        : run(dir, bash, [path.join(scripts, script).replaceAll('\\', '/'), ...args]);
      return { code: r.code, out: r.out.replaceAll(dir.replaceAll('\\', '/'), '<dir>') };
    });
    assert.deepEqual(ours, theirs, script + ' ' + args.join(' '));
    return ours.out;
  };
  const same = file => assert.equal(...dirs.map(d => fs.readFileSync(path.join(d, '.superpowers/sdd/2026-12-22-analyses', file), 'utf8').replaceAll('\r', '')), file);
  for (const n of ['1', '2', '3']) { both('executing-plans/scripts/task-start', PLAN, n); same(`task-${n}-brief.md`); }
  both('executing-plans/scripts/task-start', PLAN, '9');
  const base = run(dirs[0], 'git', ['rev-parse', 'HEAD~1']).out.trim();
  both('executing-plans/scripts/task-done', PLAN, '1', base, '--', 'node', '-p', 'JSON.stringify(1)');
  both('executing-plans/scripts/task-done', PLAN, '2', base, '--', 'node', '-e', 'process.exit(3)');
  same('progress.md');
  const packed = both('subagent-driven-development/scripts/review-package', PLAN, base, 'HEAD');
  same(/review-\S+\.diff/.exec(packed)[0]);
  both('subagent-driven-development/scripts/sdd-workspace', PLAN);
  for (const d of dirs) fs.rmSync(d, { recursive: true, force: true });
});
