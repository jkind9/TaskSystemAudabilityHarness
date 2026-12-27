'use strict';
// Takes one build through the same coding task and queue, in a throwaway repository.
// Returns which promised behaviours held and all the text the assistant had to read.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

function scenario(harness) {
  const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'gate-')), root = path.join(scratch, 'repo'), home = path.join(scratch, 'home');
  fs.mkdirSync(root);
  fs.mkdirSync(home);
  const inherited = Object.entries(process.env).filter(([key]) => !/^(GIT_|CLAUDE_|CODEX_|HARNESS_|ECC_)/i.test(key));
  const env = { ...Object.fromEntries(inherited), HOME: home, USERPROFILE: home };
  const cli = path.join(harness, 'task-system', 'task.js');
  const messages = [], facts = {};
  const git = (...args) => {
    const run = spawnSync('git', ['-c', 'core.autocrlf=false', '-c', 'user.name=T', '-c', 'user.email=t@example.invalid', ...args], { cwd: root, env, encoding: 'utf8', windowsHide: true });
    if (run.status !== 0) throw Error('git ' + args[0] + ': ' + run.stderr);
  };
  const commit = message => { git('add', '-A'); git('commit', '-qm', message); };
  const write = (name, text) => fs.writeFileSync(path.join(root, name), text);
  const read = name => fs.existsSync(path.join(root, name)) ? fs.readFileSync(path.join(root, name), 'utf8') : '';
  const task = (session, ...args) => {
    const run = spawnSync(process.execPath, [cli, ...args], { cwd: root, env: { ...env, CLAUDE_CODE_SESSION_ID: session }, encoding: 'utf8', windowsHide: true });
    const text = run.stdout + run.stderr;
    messages.push(text);
    return { ok: run.status === 0, text };
  };
  const refused = (run, reason) => !run.ok && reason.test(run.text) && !/^\s+at .+:\d+:\d+\)?$/m.test(run.text);
  const done = number => {
    const folder = path.join(root, 'task_list', 'done'), name = fs.existsSync(folder) && fs.readdirSync(folder).find(file => file.startsWith(number + '_'));
    return name ? read('task_list/done/' + name) : '';
  };

  try {
    git('init', '-q');
    write('a.py', 'x = 1\n');
    commit('base');
    task('coder', 'begin', 'Add a median', '--files', 'a.py', '--goal', 'Return the median', '--plan', '1. Write it. 2. Run it.');
    task('coder', 'files', 'add', 'b.py');
    write('b.py', 'def median(values):\n    return sorted(values)[len(values) // 2]\n');
    facts['a finish without a real check is refused'] = refused(task('coder', 'finish', '--checked', 'Not run', '--left', 'none'), /check|test/i);
    task('coder', 'finish', '--checked', 'python b.py -> exit 0', '--summary', 'Added the median.', '--left', 'Even-length lists take the upper value.');
    const record = done('00');
    facts['the record keeps the goal, check, file and leftover'] = ['Return the median', 'python b.py -> exit 0', 'b.py', 'Even-length lists'].every(part => record.includes(part));
    commit('median');

    task('owner', 'queue', 'goal', '--goal', 'Speed up imports', '--target', 'Compare readers', '--done', 'Each timing saved');
    const add = (id, waits) => task('owner', 'queue', 'add', 'Time reader ' + id, '--id', id, '--plan', 'Run it and save ' + id + '.json', ...(waits ? ['--waits-on', waits] : []));
    add('BASE');
    add('BUFFER', 'BASE:result');
    add('REPORT', 'BUFFER:result');
    add('CLEANUP', 'BUFFER');
    task('owner', 'queue', 'pause', 'until approved');
    const claim = (session, id) => task(session, 'begin', '--from', id, '--files', id + '.json');
    // Newer builds ask for the owner's word before a session joins the queue.
    const joins = task('worker', 'queue', '--help').text.includes('--owner-confirmed') ? ['--owner-confirmed'] : [];
    task('worker', 'queue', 'lane', ...joins);
    facts['a paused queue refuses claims'] = refused(claim('worker', 'BASE'), /paus|until approved/i);
    task('owner', 'queue', 'release');
    task('worker', 'next');
    facts['an item waits for the result it needs'] = refused(claim('worker', 'BUFFER'), /BASE/);
    facts['a ready item can be claimed'] = claim('worker', 'BASE').ok;
    facts['a second session cannot take a claimed item'] = refused(claim('other', 'BASE'), /taken|claimed|held|already/i);
    write('BASE.json', '{"ms":5}\n');
    const close = (id, verdict, summary, ...result) => task('worker', 'finish', '--item', id, '--checked', 'node bench.cjs ' + id + ' -> exit 0', '--verdict', verdict, ...result, '--summary', summary, '--left', 'none');
    facts['a measured result closes the item'] = close('BASE', 'measured', 'Took 5 ms.', '--result', 'BASE.json').ok;
    commit('base timing');
    task('worker', 'next');
    claim('worker', 'BUFFER');
    write('BUFFER.json', '{"ms":null}\n');
    facts['an unclear result can be recorded'] = close('BUFFER', 'inconclusive', 'The timer gave no reading.', '--result', 'BUFFER.json').ok;
    commit('unclear timing');
    facts['work needing a clear result is not started after an unclear one'] = refused(claim('worker', 'REPORT'), /BUFFER|inconclusive/i);
    // A session nobody has introduced: it may join or be refused, but the reply must be readable.
    add('EXTRA');
    task('stranger', 'queue', 'lane');
    claim('stranger', 'EXTRA');
    const rows = read('task_list/results.jsonl').trim().split('\n').filter(Boolean).map(JSON.parse);
    facts['the ledger holds both verdicts'] = rows.map(row => row.item + ' ' + row.verdict).join() === 'BASE measured,BUFFER inconclusive';
    const status = task('worker', 'queue', 'status', '--full').text, page = read('task_list/SESSION.md');
    facts['the page shows the goal and what was found'] = ['Speed up imports', 'Took 5 ms.', 'no reading'].every(part => page.includes(part)) && status.length > 0;
    facts['no message shows a stack trace'] = !messages.some(text => /^\s+at .+:\d+:\d+\)?$/m.test(text));
    facts['no message has a broken character'] = !messages.some(text => /[a-z]\?[a-z]|\uFFFD/.test(text));
    return { facts, messages: messages.join('\n'), records: [record, done('01'), page].join('\n\n') };
  } finally {
    fs.rmSync(scratch, { recursive: true, force: true });
  }
}
module.exports = { scenario };
