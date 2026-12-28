'use strict';
// New duplicate blocks: a window of 6 normalised, meaningful added lines of which the code holds more
// copies after the task than before it, and at least two. Copies are counted across all the code from
// before the task, with the task's files swapped for their new text: a block moved (into a new module,
// say) adds no copy and is not refused, and a copy of code the task never touched is. Within one file,
// a window that overlaps its previous copy (7 identical lines) is not another copy. Consecutive
// duplicate windows form one block, so a 10-line block pasted twice counts once. Based on the Study 2
// debt measure (follow-up/study-002/measures/debt.cjs).
const crypto = require('node:crypto');
const { TEST_FILE } = require('./tests.cjs');

const BLOCK = 6;
const PUNCTUATION_ONLY = /^[\s{}()[\];,:]*$/;
const PYTHON_HEADER = /^(?:import\s|from\s.+\simport\b|'{3}$|"{3}$)/;
const JS_HEADER = /^(?:['"]use strict['"];?$|import\s|(?:const|let|var)\s.+?\s*=\s*require\(['"][^'"]+['"]\);?$)/;
const normalise = line => line.trim().replace(/\s+/g, ' ');
const meaningful = line => !PUNCTUATION_ONLY.test(line);
const hash = text => crypto.createHash('sha1').update(text).digest('hex');
const windows = lines => Array.from({ length: Math.max(0, lines.length - BLOCK + 1) }, (_, i) => hash(lines.slice(i, i + BLOCK).join('\n')));
const clean = lines => lines.map(normalise).filter(meaningful);

/** The files holding each window, once per copy. */
function tally(tree) {
  const holders = new Map();
  for (const [file, text] of tree) {
    const last = new Map();
    windows(clean(String(text || '').split('\n'))).forEach((key, pos) => {
      if (last.has(key) && pos - last.get(key) < BLOCK) return;
      last.set(key, pos);
      holders.set(key, [...(holders.get(key) || []), file]);
    });
  }
  return holders;
}

/** Resolve a counted window back to the source lines, including any skipped blank lines. */
function exampleFor(tree, key, change) {
  const places = [];
  for (const [file, text] of tree) {
    const lines = String(text || '').split('\n').map((line, i) => ({ value: normalise(line), line: i + 1 })).filter(l => meaningful(l.value));
    windows(lines.map(l => l.value)).forEach((hash, pos) => {
      if (hash === key) places.push({ file, lines: lines.slice(pos, pos + BLOCK).map(l => l.line) });
    });
  }
  const inFile = places.filter(p => p.file === change.path);
  const ours = inFile.find(p => p.lines.every(n => change.addedLines?.has(n))) || inFile[0];
  const peers = places.filter(p => p.file !== ours.file || p.lines.at(-1) < ours.lines[0] || p.lines[0] > ours.lines.at(-1));
  const peer = peers.find(p => !TEST_FILE.test(p.file)) || peers[0];
  const range = p => ({ file: p.file, start: p.lines[0], end: p.lines.at(-1) });
  return { ...range(ours), match: peer && range(peer) };
}

/** files: the task's changed code files, [{ path, before, after, addedRuns: [[added line, ...], ...] }].
 *  tree: every code file before the task, [{ path, text }]; without it, only the changed files count.
 *  blocks names, for each new block, the file it was added to and every file holding a copy; windows
 *  holds what gained a copy. within, such a set from another call, limits the search to it. */
function newDuplicateBlocks(files, tree = files.map(f => ({ path: f.path, text: f.before })), within = null) {
  const prior = new Map(tree.map(f => [f.path, f.text])), now = new Map(prior);
  for (const f of files) now.set(f.path, f.after);
  const before = tally(prior), after = tally(now);
  // Copies the task added beyond the first; each is matched to one added window.
  const extra = new Map([...after].map(([key, held]) => [key, held.length - Math.max(before.get(key)?.length || 0, 1)]));
  const found = { count: 0, examples: [], testOnly: 0, testExamples: [], blocks: [], windows: new Set([...extra].filter(([, n]) => n > 0).map(([key]) => key)) };
  for (const file of files) {
    const header = /\.py$/i.test(file.path) ? PYTHON_HEADER : /\.[cm]?[jt]sx?$/i.test(file.path) ? JS_HEADER : null;
    for (const run of file.addedRuns) {
      const lines = clean(run);
      let previous = '';
      windows(lines).forEach((key, pos) => {
        const repeated = (extra.get(key) || 0) > 0 && (!within || within.has(key)) && !(header && lines.slice(pos, pos + BLOCK).every(line => header.test(line)));
        if (repeated) extra.set(key, extra.get(key) - 1);
        const kind = repeated ? (after.get(key).some(f => !TEST_FILE.test(f)) ? 'production' : 'test') : '';
        if (kind && kind !== previous) {
          found.count++;
          found.blocks.push([file.path, ...after.get(key)]);
          if (kind === 'test') found.testOnly++;
          const examples = kind === 'test' ? found.testExamples : found.examples;
          if (examples.length < 3) examples.push(exampleFor(now, key, file));
        }
        previous = kind;
      });
    }
  }
  return found;
}

function describeBlock(example) {
  const range = e => e.file + ':' + e.start + '-' + e.end;
  return range(example) + (example.match ? ' matches ' + range(example.match) : '');
}

module.exports = { newDuplicateBlocks, describeBlock, BLOCK, clean, windows };
