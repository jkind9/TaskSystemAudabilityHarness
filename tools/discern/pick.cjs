'use strict';
// Picks the final's unseen work by a fixed seed and saves it in tasks.json, before any run. It prints task names only, never what a task hides.
// Usage: node tools/discern/pick.cjs <name> <seed> <regrade list> <coding problem,...>
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');

const shuffled = (ids, seed) => [...ids].sort((a, b) => key(seed, a).localeCompare(key(seed, b)));
const key = (seed, id) => createHash('sha256').update(seed + ' ' + id).digest('hex');

/** Nine tasks in three queues, at least `clean` of them clean. Later non-clean picks give way if the draw holds too few. */
function pick(tasks, seed, count = 9, clean = 2) {
  const order = shuffled(tasks.map(t => t.id), seed).map(id => tasks.find(t => t.id === id)), drawn = order.slice(0, count);
  for (const spare of order.slice(count).filter(t => t.clean)) {
    if (drawn.filter(t => t.clean).length >= clean) break;
    drawn[drawn.findLastIndex(t => !t.clean)] = spare;
  }
  if (drawn.length < count || drawn.filter(t => t.clean).length < clean) throw Error('Too few tasks to pick from');
  return Array.from({ length: count / 3 }, (_, q) => drawn.filter((_, i) => i % (count / 3) === q).map(t => t.id));
}

if (require.main === module) {
  const [name, seed, regrade, problems] = process.argv.slice(2), file = path.join(__dirname, 'tasks.json'), lists = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (lists[name]) throw Error(name + ' is already chosen');
  // A task whose published scores this PC's grader does not reproduce, or which needs files the runner does not supply, is left out.
  const off = new Set(fs.readFileSync(regrade, 'utf8').split('\n').map(l => l.split(' ')[0]));
  const held = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../../private/discern/index.json'), 'utf8')).tasks.filter(t => t.pool === 'held-back');
  const fit = held.filter(t => !off.has(t.id) && !t.mounts?.length);
  lists[name] = { seed, from: fit.length + ' of ' + held.length + ' held-back tasks', queues: pick(fit, seed), problems: shuffled(problems.split(','), seed) };
  // Same layout as the rest of the file: one entry per line.
  const text = fs.readFileSync(file, 'utf8').trimEnd().replace(/\s*\}$/, '');
  fs.writeFileSync(file, text + ',\n  ' + JSON.stringify(name) + ': ' + JSON.stringify(lists[name], null, 1).replace(/\n\s*/g, ' ') + '\n}\n');
  console.log(JSON.stringify(lists[name], null, 1));
}
module.exports = { pick };
