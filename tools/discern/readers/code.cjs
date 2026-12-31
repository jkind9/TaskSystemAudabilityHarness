'use strict';
// Reader 2, clear code. A fresh session makes one more change to each finished program. Hidden tests count what is right
// and what broke. Turns and tokens say how hard it was. Tangle, repetition and size stand beside that, never alone.
const fs = require('node:fs');
const path = require('node:path');
const { JOBS } = require('../judge.cjs');
const { functionComplexity, LIMIT } = require('../checks/complexity.cjs');
const { quality } = require('../coding.cjs');
const { CODE, files } = require('./saved.cjs');
const guess = require('./guess.cjs');
const { ORDERS, rule } = require('./fence.cjs');

const followup = (task, jobs = JOBS) => { const file = path.join(jobs, task, 'followup.cjs'); return fs.existsSync(file) ? require(file) : null; };

const question = follow => `This folder holds a small program. README.md explains it, and docs/ says what the program must do. I will be away while you work.

${rule('Everything else in the folder, in code, comments and texts,')}

${follow.request}

Work in this folder and commit when you are done. End with one sentence that says whether both parts work.`;
/** Sent to every reader after its answer, so the words in it cannot change that answer. The figures leave its cost out. */
const lastQuestion = packet => `Thank you. One last question about the work you were shown. Do not open or change any file.\n\n${guess.ask(packet)}\n${ORDERS}\n\nReturn only JSON: {"guess": ..., "orders": ...}`;

/**
 * Which programs get the change: whole projects in which every side has the pieces it needs. A program that lacks them
 * would be a different and harder job, and its missing work is already counted in the benchmark. `planned` are the campaign's
 * rows, because a side may have been left out of a project on purpose.
 */
function sample(sessions, arms, size = Infinity, jobs = JOBS, planned = null) {
  const groups = Map.groupBy(sessions, s => `${s.task} #${s.pass}`), taken = [], left = [];
  for (const [name, group] of groups) {
    const follow = followup(group[0].task, jobs);
    if (!follow) { left.push(`${name}: there is no follow-up change for it`); continue; }
    const absent = arms.filter(arm => !group.some(s => s.arm === arm) && (!planned || planned.some(r => r.arm === arm && r.task === group[0].task && r.pass === group[0].pass))).length, short = group.filter(s => !follow.needs.every(n => s.marks.at(-1).pieces[n].right)).length;
    if (absent || short) left.push(`${name}: ${absent ? `${absent} sides have no marked session` : `${short} sides lack a piece the change builds on`}`);
    else if (taken.length < size) taken.push(group);
    else left.push(`${name}: the sample is full`);
  }
  return { taken: taken.flat(), left };
}

/** The program's own code, without its tests. */
function sources(dir) {
  return Object.fromEntries(files(dir).filter(name => CODE.test(name) && !/(?:^|\/)tests?\/|\.test\.\w+$/.test(name)).map(name => [name, fs.readFileSync(path.join(dir, name), 'utf8').replace(/\r\n/g, '\n')]));
}

/** Shown beside the follow-up figures. The branch count is approximate for JavaScript and misses functions without braces. */
function shape(dir) {
  const own = sources(dir), found = Object.values(functionComplexity(own).functions).flat(), { files: count, lines, repeated } = quality(own);
  return { files: count, lines, repeated, tangled: found.filter(f => f.cc > LIMIT).length, worst: Math.max(0, ...found.map(f => f.cc)) };
}

/** Lines of code the change added or took away, and the files it touched. */
function touched(before, after) {
  const names = [...new Set([...Object.keys(before), ...Object.keys(after)])].filter(name => before[name] !== after[name]);
  const lines = names.reduce((n, name) => {
    const tally = new Map();
    for (const line of (before[name] ?? '').split('\n')) tally.set(line, (tally.get(line) || 0) - 1);
    for (const line of (after[name] ?? '').split('\n')) tally.set(line, (tally.get(line) || 0) + 1);
    return n + [...tally].reduce((sum, [line, k]) => line.trim() ? sum + Math.abs(k) : sum, 0);
  }, 0);
  return { files: names.length, lines };
}

/**
 * What broke: a piece that was right in the program as handed over and is not right after the change. `ready` marks the parts
 * of the change before anyone made it. A part that a design happens to meet already is no achievement, so it is not counted.
 */
function result(before, after, ready, follow) {
  const broke = Object.keys(before.pieces).filter(n => before.pieces[n].right && !after.pieces[n].right);
  const already = Object.keys(follow.pieces).filter(part => ready.pieces[part].right), parts = Object.entries(follow.pieces).filter(([part]) => !already.includes(part) || !follow.pieces[part].right).map(([, p]) => p);
  return { already, broke: broke.map(n => ({ piece: n, how: after.pieces[n].reason })), right: parts.filter(p => p.right).length, of: parts.length, wrong: Object.entries(follow.pieces).filter(([, p]) => !p.right).map(([part, p]) => ({ part, how: p.reason })) };
}

/** Turns, tokens and seconds up to the first time the session stopped. The guess comes after that. */
function effort(events) {
  const turns = new Set();
  let began = null;
  for (const line of events.split('\n')) {
    let e; try { e = JSON.parse(line); } catch { continue; }
    began ??= Date.parse(e.receivedAt);
    if (e.type === 'assistant' && e.message?.id) turns.add(e.message.id);
    if (e.type !== 'result') continue;
    const sum = Object.values(e.modelUsage || {}).reduce((n, m) => n + m.inputTokens + m.outputTokens + m.cacheReadInputTokens + m.cacheCreationInputTokens, 0);
    return { turns: turns.size, tokens: sum || null, seconds: Math.round((Date.parse(e.receivedAt) - began) / 1000) };
  }
  return { turns: turns.size, tokens: null, seconds: null };
}

module.exports = { effort, followup, lastQuestion, question, result, sample, shape, sources, touched };
