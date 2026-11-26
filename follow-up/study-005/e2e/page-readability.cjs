'use strict';
// Is the new session page easier to read correctly? The same boards are rendered by the old and the new
// page code; blind readers answer the same factual questions from one version of each board, and their
// answers are checked against the board itself.
//   node page-readability.cjs build --old <harness copy> --new <harness copy> --out <folder> <board folder>...
//        (a board folder holds task_list/; it is copied first, never changed)
//   node page-readability.cjs grade --out <folder>
// build writes reader-1.json and reader-2.json (each reader sees every board once, half in each layout,
// with no layout named) and key.json.
const fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { spawnSync } = require('node:child_process');

const git = (root, ...a) => spawnSync('git', a, { cwd: root, encoding: 'utf8', windowsHide: true, maxBuffer: 256 * 1024 * 1024 });
const field = (t, n) => (t.match(new RegExp('^' + n + ':[ \\t]*(.*)$', 'm')) || [])[1]?.trim() || '';

/** A private copy of a board, committed, so the page code finds the results it checks. */
function copyBoard(src) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'readability-'));
  fs.cpSync(path.join(src, 'task_list'), path.join(root, 'task_list'), { recursive: true, filter: f => !/[\\/](done|closed|archive|pending_review)[\\/]/.test(f) || /\.md$/.test(f) });
  for (const f of new Set(fs.readFileSync(path.join(root, 'task_list', 'results.jsonl'), 'utf8').split('\n').filter(Boolean).map(l => { try { return JSON.parse(l).result?.path; } catch { return null; } }).filter(Boolean))) {
    if (fs.existsSync(path.join(src, f))) { fs.mkdirSync(path.dirname(path.join(root, f)), { recursive: true }); fs.copyFileSync(path.join(src, f), path.join(root, f)); }
  }
  for (const a of [['init', '-q'], ['config', 'user.name', 'R'], ['config', 'user.email', 'r@example.invalid'], ['add', '-A'], ['commit', '-qm', 'copy']]) git(root, ...a);
  return root;
}
function render(harness, root) {
  const r = spawnSync(process.execPath, [path.join(harness, 'task-system', 'task.js'), 'queue', 'page'], { cwd: root, encoding: 'utf8', windowsHide: true, env: { ...process.env, CLAUDE_CODE_SESSION_ID: 'reader' } });
  if (r.status !== 0) throw new Error(r.stderr);
  return fs.readFileSync(path.join(root, 'task_list', 'SESSION.md'), 'utf8');
}

/** Questions with answers taken from the board's own files (the new code's readers decide what is ready). */
function questions(harness, root) {
  const q = require(path.join(harness, 'task-system', 'queue.js')), board = path.join(root, 'task_list');
  const all = q.items(board), rows = q.rows(board).filter(r => r.item && r.task);
  const ready = all.filter(i => !q.blocker(i, all)).map(i => i.id);
  const owner = all.filter(i => i.status === 'queued' && i.owner.length).map(i => i.id);
  const done = rows.slice(-6), pick = done[Math.floor(done.length / 2)] || rows[rows.length - 1];
  const left = [...rows].reverse().find(r => r.left && !/^none\.?$/i.test(r.left.trim()));
  const goal = fs.existsSync(path.join(board, 'queue', 'GOAL.md')) ? fs.readFileSync(path.join(board, 'queue', 'GOAL.md'), 'utf8') : '';
  const steer = goal.split('\n').filter(l => /^- \d{4}-\d\d-\d\d \d\d:\d\d, owner:/.test(l)).pop();
  return [
    { q: 'Which item will run next? Give its id, or say none.', kind: 'id', answer: ready[0] || 'none' },
    pick && { q: 'What verdict did item ' + pick.item + ' get?', kind: 'verdict', answer: pick.verdict },
    { q: 'How many items are waiting on the owner (the person reading)?', kind: 'count', answer: owner.length },
    steer && { q: 'What did the owner most recently ask for, and what changed in the queue because of it? One sentence.', kind: 'text', answer: steer.replace(/^- /, '') },
    left && { q: 'What open questions or decisions did item ' + left.item + ' leave? List them briefly.', kind: 'text', answer: left.left },
  ].filter(Boolean);
}

function build(a, boards) {
  fs.mkdirSync(a.out, { recursive: true });
  const key = [], readers = [[], []];
  boards.forEach((src, n) => {
    const root = copyBoard(src);
    const pages = { old: render(a.old, root), new: render(a.new, root) };
    const qs = questions(a.new, root);
    fs.rmSync(root, { recursive: true, force: true });
    const first = n % 2 ? 'old' : 'new';
    [first, first === 'old' ? 'new' : 'old'].forEach((layout, r) => {
      const label = 'page-' + (n + 1) + '-' + String.fromCharCode(97 + r);
      readers[r].push({ label, page: pages[layout], questions: qs.map(x => x.q) });
      key.push({ label, board: path.basename(src), layout, bytes: Buffer.byteLength(pages[layout]), questions: qs });
    });
  });
  readers.forEach((list, r) => fs.writeFileSync(path.join(a.out, 'reader-' + (r + 1) + '.json'), JSON.stringify(list, null, 1)));
  fs.writeFileSync(path.join(a.out, 'key.json'), JSON.stringify(key, null, 1));
  console.log(boards.length + ' boards, 2 layouts, ' + key.length + ' pages written to ' + a.out);
}

/** Machine-checks the id, verdict and count answers; reports the readers' ease ratings and text answers. */
function grade(a) {
  const key = JSON.parse(fs.readFileSync(path.join(a.out, 'key.json'), 'utf8'));
  const answers = [1, 2].flatMap(r => JSON.parse(fs.readFileSync(path.join(a.out, 'answers-' + r + '.json'), 'utf8')));
  const rows = key.map(k => {
    const got = answers.find(x => x.label === k.label) || { answers: [] };
    const checks = k.questions.map((q, i) => {
      const said = String(got.answers[i] ?? '').toLowerCase();
      if (q.kind === 'id') return new RegExp('\\b' + String(q.answer).toLowerCase() + '\\b').test(said);
      if (q.kind === 'verdict') return new RegExp('\\b' + q.answer.replace('-', '[- ]') + '\\b').test(said) && (q.answer !== 'adopted' || !/not[- ]adopted/.test(said));
      if (q.kind === 'count') return new RegExp('\\b' + q.answer + '\\b').test(said);
      return null;
    });
    return { label: k.label, board: k.board, layout: k.layout, bytes: k.bytes, right: checks.filter(c => c === true).length, checked: checks.filter(c => c !== null).length, ease: got.ease ?? null, text: k.questions.map((q, i) => (q.kind === 'text' ? { truth: q.answer, said: got.answers[i] } : null)).filter(Boolean) };
  });
  const sum = layout => { const list = rows.filter(r => r.layout === layout); return { pages: list.length, right: list.reduce((s, r) => s + r.right, 0), of: list.reduce((s, r) => s + r.checked, 0), ease: list.reduce((s, r) => s + (r.ease || 0), 0) / list.length, bytes: Math.round(list.reduce((s, r) => s + r.bytes, 0) / list.length) }; };
  const out = { old: sum('old'), new: sum('new'), rows };
  fs.writeFileSync(path.join(a.out, 'grade.json'), JSON.stringify(out, null, 1));
  console.log(JSON.stringify({ old: out.old, new: out.new }, null, 1));
}

if (require.main === module) {
  const [cmd, ...rest] = process.argv.slice(2), a = { _: [] };
  for (let i = 0; i < rest.length; i++) { if (rest[i].startsWith('--')) a[rest[i].slice(2)] = path.resolve(rest[++i]); else a._.push(path.resolve(rest[i])); }
  if (cmd === 'build') build(a, a._); else if (cmd === 'grade') grade(a); else throw new Error('usage: build|grade');
}
