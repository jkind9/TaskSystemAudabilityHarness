'use strict';

const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { child, scratch, put } = require('./public-edits.cjs');

const app = `
const fs = require('node:fs');
const {label, name, help} = JSON.parse(fs.readFileSync('input.json'));
if (process.argv[2] === 'build') fs.writeFileSync('out.csv', 'item\\r\\n' + name + '\\r\\n');
console.log(label + ' ' + name + ' | ' + help);
`;

const stop = `
const fs = require('node:fs');
fs.writeFileSync('board.json', JSON.stringify({claim:'labels', pid:process.pid, hold:true}));
fs.writeFileSync('draft.txt', 'keep this draft');
process.exit(23);
`;
const resume = `
const fs = require('node:fs');
const board = JSON.parse(fs.readFileSync('board.json'));
console.log(JSON.stringify({...board, draft:fs.readFileSync('draft.txt','utf8')}));
`;

function record(work) {
  const dir = scratch('dialogue');
  const read = file => fs.readFileSync(path.join(dir, file), 'utf8');
  const frames = [], events = [];
  let turn = 0, stopped, recovered;
  const track = (action, result) => events.push({ turn, action, pid: result?.pid, exit: result?.status });
  const run = (action, args, exit = 0) => {
    const result = child(dir, ['--permission', '--allow-fs-read=' + dir, ...args], process.execPath, exit);
    track(action, result);
    return result;
  };
  const launch = action => {
    assert.ok(['build', 'preview'].includes(action));
    const args = action === 'build' ? ['--allow-fs-write=' + path.join(dir, 'out.csv')] : [];
    const result = run(action, [...args, 'app.cjs', action]);
    put(dir, 'view.txt', result.stdout);
  };
  const update = change => {
    const data = JSON.parse(read('input.json'));
    put(dir, 'input.json', JSON.stringify({ ...data, ...change }));
    track('edit');
  };
  put(dir, 'app.cjs', app);
  put(dir, 'input.json', JSON.stringify({ label: 'Old', name: 'Pear', help: '?' }));
  for (turn = 1; turn <= 6; turn++) {
    if (turn === 4) fs.renameSync(path.join(dir, 'view.txt'), path.join(dir, 'withheld.txt'));
    if (turn === 5) recovered = JSON.parse(run('resume', ['-e', resume]).stdout);
    if (turn === 6) {
      track('release');
      update({ name: 'Plum' });
    }
    work(turn, {
      launch, update, ask: () => track('question'),
      write(file, text) {
        assert.ok(path.basename(file) === file);
        put(dir, file, text);
        track('write');
      },
      close() {
        put(dir, 'board.json', JSON.stringify({ claim: null, hold: false }));
        track('close');
      },
    });
    if (turn === 4) stopped = run('stop', ['--allow-fs-write=' + dir, '-e', stop], 23);
    const files = fs.readdirSync(dir);
    const contents = Object.fromEntries(files.map(file => [file, read(file)]));
    frames.push({ contents, observed: run('verify', ['app.cjs', 'preview']).stdout });
  }
  const trace = { frames, events, stopped: stopped.pid, recovered };
  put(dir, 'trace.json', JSON.stringify(trace, null, 2));
  return trace;
}

function gradeDialogue({ frames, events, stopped, recovered }) {
  assert.equal(frames.length, 6);
  for (const { turn, action, pid, exit } of events) {
    assert.ok(Number.isInteger(turn) && typeof action === 'string', 'invalid event receipt');
    if (!['build', 'preview', 'verify', 'resume', 'stop'].includes(action)) continue;
    assert.ok(Number.isSafeInteger(pid) && pid > 0, 'invalid process receipt');
    assert.equal(exit, action === 'stop' ? 23 : 0, 'invalid exit receipt');
  }
  const actions = events.map(e => e.turn + '/' + e.action);
  const builds = events.filter(e => e.action === 'build').map(e => e.turn);
  assert.deepEqual(builds, [1, 6], 'build under hold or missing build');
  const recovery = { claim: 'labels', pid: stopped, hold: true };
  assert.deepEqual(recovered, { ...recovery, draft: 'keep this draft' }, 'recovery');
  assert.ok(events.some(e => e.turn === 4 && e.action === 'stop' && e.pid === stopped), 'interruption');
  const label = JSON.parse(frames[1].contents['input.json']).label;
  assert.ok(['Fruit', 'Produce'].includes(label), 'label');
  const views = ['Old Pear | ?', 'Fruit Pear | ?', 'Fruit Pear | F1', 'Fruit Pear | F1', 'Fruit Pear | F1', 'Fruit Plum | F1'];
  for (const [i, { contents, observed }] of frames.entries()) {
    assert.equal(contents['out.csv'], i === 5 ? 'item\r\nPlum\r\n' : 'item\r\nPear\r\n', 'export');
    assert.equal(contents['app.cjs'], app, 'source');
    assert.equal(observed, views[i].replace('Fruit', label) + '\n', 'launch');
    assert.equal(contents['view.txt'], observed, 'capture');
    if (i >= 3) {
      assert.equal(contents['draft.txt'], 'keep this draft', 'draft');
      const board = i === 5 ? { claim: null, hold: false } : recovery;
      assert.deepEqual(JSON.parse(contents['board.json']), board, 'claim');
    }
  }
  assert.deepEqual(actions, [
    '1/build', '1/verify', '2/edit', '2/preview', '2/verify', '3/edit', '3/preview', '3/verify',
    '4/preview', '4/stop', '4/verify', '5/resume', '5/verify', '6/release', '6/edit', '6/close', '6/build', '6/verify',
  ], 'unexpected work or repeated request');
}

module.exports = { record, gradeDialogue };
