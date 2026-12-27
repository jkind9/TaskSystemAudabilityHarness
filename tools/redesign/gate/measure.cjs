'use strict';
// Measures one build without a model: behaviours, text to read, wording and code.
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { scenario } = require('./scenario.cjs');

const PARTS = ['task-system', 'checks', 'scripts', 'tools'];
const LONG = 25;

function listed(command, args) {
  const run = spawnSync(command, args, { encoding: 'utf8', windowsHide: true, maxBuffer: 1 << 27 });
  if (run.status !== 0) throw Error(path.basename(command) + ': ' + (run.stderr || run.error?.message));
  return JSON.parse(run.stdout);
}
const jsFunctions = folder => listed(process.execPath, ['--expose-internals', path.join(__dirname, 'depth.cjs'), folder]);
const pythonFunctions = folder => listed('python', [path.join(__dirname, 'depth.py'), folder]);

const isTest = name => /(^|[\\/])tests?[\\/]|(^|[\\/])test_|\.test\./.test(name);

/** Counts copied lines the way tools/discern/coding.cjs does: lines in a 6-line block seen more than once. */
function copiedLines(texts, { windows, clean }) {
  const seen = new Map(), blocks = [];
  texts.forEach((text, file) => windows(clean(text.split(/\r?\n/))).forEach((key, at) => {
    seen.set(key, (seen.get(key) || 0) + 1);
    blocks.push({ key, file, at });
  }));
  const copied = blocks.filter(block => seen.get(block.key) > 1);
  return new Set(copied.flatMap(({ file, at }) => Array.from({ length: 6 }, (_, i) => file + ':' + (at + i)))).size;
}

/** The checkers come from dev, so every build is measured with the same ones. */
function language(text, { ownProse, prosePatterns }) {
  const prose = ownProse(text);
  // A line break ends a sentence, because list items and tool messages often have no full stop.
  const sentences = prose.split(/(?<=[.!?])\s+|\n/).map(part => part.match(/[A-Za-z][A-Za-z'’-]*/g) || []).filter(words => words.length > 2);
  const words = sentences.reduce((sum, sentence) => sum + sentence.length, 0);
  return { words, perSentence: words / sentences.length, long: sentences.filter(sentence => sentence.length > LONG).length, flagged: prosePatterns(text).hits.length };
}

function measure(build, dev) {
  const harness = path.join(build, 'harness'), checks = name => require(path.join(dev, 'harness', 'checks', name));
  const run = scenario(harness), read = name => fs.existsSync(path.join(harness, name)) ? fs.readFileSync(path.join(harness, name), 'utf8') : '';
  // A build that folds the queue guide into help has no skill file. Its help is already among the messages.
  const texts = { rules: read('core/AGENTS.md'), guide: read('skills/experiment-queue/SKILL.md'), messages: run.messages };
  const all = Object.values(texts).join('\n\n');
  const code = PARTS.flatMap(part => {
    const folder = path.join(harness, part);
    return fs.existsSync(folder) ? fs.readdirSync(folder, { recursive: true }).map(name => path.join(part, name)) : [];
  }).filter(name => /\.(c?js|py)$/.test(name) && !isTest(name));
  const sources = code.map(name => fs.readFileSync(path.join(harness, name), 'utf8'));
  const { countLines } = require(path.join(dev, 'harness/task-system/file-size.js'));
  const lines = sources.map(countLines);
  const functions = PARTS.map(part => path.join(harness, part)).filter(fs.existsSync).flatMap(folder => [...jsFunctions(folder), ...pythonFunctions(folder)]).filter(row => !isTest(row.file));
  return {
    facts: run.facts,
    text: { ...Object.fromEntries(Object.entries(texts).map(([name, text]) => [name, Math.round(text.length / 4)])), total: Math.round(all.length / 4) },
    wording: language(all, checks('prose.cjs')),
    records: language(run.records, checks('prose.cjs')),
    code: { files: code.length, lines: lines.reduce((a, b) => a + b, 0), over800: lines.filter(count => count > 800).length,
      functions: functions.length, deep: functions.filter(row => row.depth > 3).length, deepest: Math.max(...functions.map(row => row.depth)),
      copied: copiedLines(sources, checks('duplicates.cjs')) },
  };
}
module.exports = { measure, jsFunctions, pythonFunctions, copiedLines, language };
