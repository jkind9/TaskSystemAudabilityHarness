'use strict';
// Applies rules.json to finished model runs of dev and the new build. Starts no model. See README.md in this folder.
// Usage: node tools/redesign/gate/judge.cjs pack <analysis folder> <dev> <new> <page.md>
//        node tools/redesign/gate/judge.cjs decide <analysis folder> <coding folder> <page.md> <dev> <new>
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { interval } = require('../../discern/plan.cjs');
const { compare } = require('../1-change-or-luck/compare.cjs');
const rules = require('./rules.json');
const { campaign } = require('./evidence.cjs');

const json = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const sum = values => values.reduce((a, b) => a + b, 0);
const mean = values => sum(values) / values.length;
const verdict = (name, state, why) => ({ name, state, why });

function byTask(rows, dev, next) {
  const tasks = new Map();
  for (const row of rows) {
    if (row.invalid || ![dev, next].includes(row.arm)) continue;
    const passes = tasks.get(row.task) || {};
    if (passes[row.pass]?.[row.arm]) return [];
    passes[row.pass] = { ...passes[row.pass], [row.arm]: row };
    tasks.set(row.task, passes);
  }
  return [...tasks.values()].map(passes => Object.values(passes).filter(pair => pair[dev] && pair[next])).filter(pairs => pairs.length);
}

function answers(tasks, dev, next) {
  const { tasks: wanted, passes, worstDrop } = rules.answers, pairs = sum(tasks.map(list => list.length));
  const valid = (pair, i) => [dev, next].every(arm => {
    const { pass, score } = pair[arm];
    return pass === i + 1 && Number.isFinite(score) && score >= 0 && score <= 3;
  });
  if (tasks.length !== wanted || tasks.some(list => list.length !== passes || !list.every(valid))) {
    return verdict('Equal answers', 'unclear', `Expected ${passes} scored passes per task on ${wanted} tasks. Found ${pairs} pairs.`);
  }
  const gaps = tasks.map(list => list.map(pair => pair[next].score - pair[dev].score)), [low, high] = interval(gaps);
  const why = `score changed by ${mean(gaps.flat()).toFixed(2)} of 3, 95% interval ${low.toFixed(2)} to ${high.toFixed(2)}, allowed drop ${worstDrop}`;
  if (low > -worstDrop) return verdict('Equal answers', 'met', why);
  return verdict('Equal answers', high < 0 ? 'missed' : 'unclear', why);
}

function tokens(tasks, dev, next) {
  // A session stopped by the clock reports no tokens. Counting it as free would flatter its build.
  const complete = row => Number.isFinite(row.tokens) && row.tokens > 0 && !row.tokensPartial;
  const metered = tasks.filter(list => list.length === rules.answers.passes && list.every(pair => complete(pair[dev]) && complete(pair[next])));
  if (metered.length < 0.9 * rules.answers.tasks) return verdict('Fewer tokens', 'unclear', `only ${metered.length} tasks have token counts for both builds`);
  const total = arm => metered.map(list => mean(list.map(pair => pair[arm].tokens))), old = total(dev), now = total(next);
  const ratio = sum(now) / sum(old), direction = compare(old, now, 'lower');
  const why = `${metered.length} complete tasks, ${ratio.toFixed(3)} times dev's tokens, sign test says ${direction}`;
  if (direction === 'better' && ratio <= rules.tokens.ratioAtMost) return verdict('Fewer tokens', 'met', why);
  return verdict('Fewer tokens', direction === 'worse' || ratio >= 1 ? 'missed' : 'unclear', why);
}

// Only two recorded timeouts on the same submission count as zero.
function passed(grade) {
  if (!grade?.valid) return grade?.error === 'grader timeout' && grade.repeatedTimeout ? 0 : null;
  const { passed, collected } = grade;
  return Number.isInteger(passed) && Number.isInteger(collected) && collected > 0 && passed >= 0 && passed <= collected ? passed / collected : null;
}

function coding(rows, dev, next) {
  const { problems, worstDrop } = rules.coding;
  const tasks = byTask(rows, dev, next);
  const pairs = tasks.filter(list => list.length === 1).map(list => list[0]).filter(pair => {
    const [a, b] = [pair[dev], pair[next]];
    return [a, b].every(row => row.pass === 1 && passed(row.grade) !== null) &&
      (!a.grade.valid || !b.grade.valid || a.grade.collected === b.grade.collected);
  });
  if (tasks.length !== problems || pairs.length !== problems) {
    const why = `${pairs.length} of ${problems} problems graded for both builds`;
    return [verdict('Equal code checks', 'unclear', why), verdict('Better code style', 'unclear', why)];
  }
  const share = arm => mean(pairs.map(pair => passed(pair[arm].grade))), gap = share(next) - share(dev);
  const total = (arm, pick) => sum(pairs.map(pair => pick(pair[arm])));
  const deep = arm => 100 * total(arm, row => row.style.deep) / total(arm, row => row.style.functions);
  const copied = arm => 100 * total(arm, row => row.quality.repeated) / total(arm, row => row.quality.lines);
  const comparable = [deep(dev), deep(next), copied(dev), copied(next)].every(Number.isFinite);
  const better = deep(next) < deep(dev) && copied(next) <= copied(dev);
  return [verdict('Equal code checks', gap >= -worstDrop - Number.EPSILON ? 'met' : 'missed', `${(100 * share(next)).toFixed(0)}% passed against ${(100 * share(dev)).toFixed(0)}%`),
    !comparable ? verdict('Better code style', 'unclear', 'Missing production lines or functions') :
    verdict('Better code style', better ? 'met' : 'missed', `functions nested over three levels ${deep(next).toFixed(0)}% against ${deep(dev).toFixed(0)}%, copied lines per 100 ${copied(next).toFixed(1)} against ${copied(dev).toFixed(1)}`)];
}

function reading(page, key) {
  const choices = [...page.matchAll(/^Choice:[ \t]*(A|B|tie)[ \t]*\r?$/gim)].map(match => match[1].toUpperCase());
  if (choices.length !== rules.reading.pairs || key.length !== choices.length || (page.match(/^Choice:/gim) || []).length !== choices.length) return verdict('Reports easier to act on', 'unclear', `${choices.length} of ${rules.reading.pairs} pairs answered`);
  const wins = choices.filter((choice, i) => key[i][choice] === 'new').length;
  return verdict('Reports easier to act on', wins >= rules.reading.preferNew ? 'met' : 'missed', `blind model readers chose the new build in ${wins} of ${choices.length} pairs`);
}

/** Correctness first: a cheaper build that answers worse is rejected whatever else it gained. */
function decision(results) {
  const missed = results.filter(result => result.state === 'missed');
  if (missed.some(result => result.name.startsWith('Equal'))) return 'REJECT: an accuracy check missed its target';
  if (results.some(result => result.state === 'unclear')) return 'CANNOT TELL: keep dev';
  return missed.length ? 'KEEP DEV: a goal was missed' : 'ADOPT: both scores meet their margins, with fewer tokens and better style measures';
}

const order = id => createHash('sha256').update(id).digest('hex');

/** Eight pairs of closing messages on one page, with the builds hidden. The key goes beside it. */
function packet(folder, dev, next, rows) {
  const { lastMessage } = require('../../discern/reader.cjs');
  const pairs = byTask(rows, dev, next).map(list => list[0]).sort((a, b) => order(a[dev].task).localeCompare(order(b[dev].task))).slice(0, rules.reading.pairs);
  const text = row => {
    const message = lastMessage(fs.readFileSync(path.join(folder, row.id, 'events.jsonl'), 'utf8'));
    if (!message.trim() || /^Choice:/im.test(message)) throw Error('Missing or ambiguous report for ' + row.id);
    return message.replaceAll('\r\n', '\n');
  };
  const side = pair => order('side ' + pair[dev].task);
  const left = new Set(pairs.map(side).sort().slice(0, rules.reading.pairs / 2));
  const key = pairs.map(pair => left.has(side(pair)) ? { A: 'new', B: 'dev' } : { A: 'dev', B: 'new' });
  const parts = pairs.map((pair, i) => ['A', 'B'].map(side => `### ${i + 1}${side}\n\n${text(pair[key[i][side] === 'dev' ? dev : next])}`).join('\n\n') + '\n\nChoice:');
  const blank = '# Which report tells you sooner what to do next?\n\nAfter each pair write A, B or tie on the Choice line. Do not open the key first.\n\n' + parts.map((part, i) => `## Pair ${i + 1}\n\n${part}`).join('\n\n') + '\n';
  return { blank, key };
}

function pack(folder, dev, next, page) {
  const { blank, key } = packet(folder, dev, next, campaign(folder, dev, next).rows);
  if (fs.existsSync(page) || fs.existsSync(page + '.key.json')) throw Error('The reading page or key already exists.');
  fs.writeFileSync(page, blank, { flag: 'wx' });
  fs.writeFileSync(page + '.key.json', JSON.stringify(key) + '\n', { flag: 'wx' });
}

function codingRows(folder, rows) {
  const { pythonFunctions } = require('./measure.cjs');
  const written = row => !/(^|\/)(tests?|task_list|items|docs|files)\/|(^|\/)(test_|conftest)|_test\.py$/.test(row.file);
  return rows.map(row => {
    const at = path.join(folder, row.id), functions = pythonFunctions(path.join(at, 'source')).filter(written);
    const grade = json(path.join(at, 'grade.json')), first = path.join(at, 'grade-first.json');
    const matches = attempt => attempt.problem === row.task && attempt.checkpoint === 2 &&
      attempt.source?.endsWith('/' + row.id + '/source');
    if (!matches(grade)) throw Error('Wrong grade for ' + row.id);
    const prior = fs.existsSync(first) && json(first);
    grade.repeatedTimeout = prior && matches(prior) && !prior.valid && prior.error === 'grader timeout';
    return { ...row, grade, style: { functions: functions.length, deep: functions.filter(item => item.depth > 3).length } };
  });
}

function decide(analysis, codingFolder, page, dev, next) {
  const analysisRun = campaign(analysis, dev, next), codeRun = campaign(codingFolder, dev, next, true);
  if ([dev, next].some(arm => analysisRun.arms[arm] !== codeRun.arms[arm])) throw Error('The campaigns used different commits.');
  const tasks = byTask(analysisRun.rows, dev, next);
  const { blank, key } = packet(analysis, dev, next, analysisRun.rows);
  const filled = fs.readFileSync(page, 'utf8').replaceAll('\r\n', '\n');
  if (filled.replace(/^Choice:.*$/gm, 'Choice:').trim() !== blank.trim() ||
      JSON.stringify(key) !== JSON.stringify(json(page + '.key.json'))) throw Error('The reading page or key changed.');
  const results = [answers(tasks, dev, next), ...coding(codingRows(codingFolder, codeRun.rows), dev, next),
    tokens(tasks, dev, next), reading(filled, key)];
  console.log(['| Goal | Result | Why |', '|---|---|---|', ...results.map(result => `| ${result.name} | ${result.state} | ${result.why} |`), '', decision(results)].join('\n'));
}

function main() {
  const [command, ...args] = process.argv.slice(2);
  if (command === 'pack' && args.length === 4) pack(...args);
  else if (command === 'decide' && args.length === 5) decide(...args);
  else { console.error('Usage: judge.cjs pack <analysis folder> <dev> <new> <page.md>\n       judge.cjs decide <analysis folder> <coding folder> <page.md> <dev> <new>'); process.exitCode = 2; }
}
if (require.main === module) {
  try { main(); } catch (error) {
    console.error('CANNOT TELL: keep dev. ' + error.message);
    process.exitCode = 2;
  }
}
module.exports = { answers, byTask, coding, decision, pack, reading, tokens };
