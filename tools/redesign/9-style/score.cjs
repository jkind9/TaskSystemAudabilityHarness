'use strict';
// Marks reader replies against the sealed cases and applies the rule fixed before any report was written.
const cases = require('./cases.cjs');

const QUESTIONS = ['outcome', 'number', 'risk', 'next'];
const mean = list => list.reduce((a, b) => a + b, 0) / list.length;

/** One row per case read. A reply that is not JSON marks every answer wrong, as a reader who gave none. */
function mark(reply, sheet, model) {
  let said; try { said = JSON.parse(reply.slice(reply.indexOf('{'), reply.lastIndexOf('}') + 1)); } catch { said = {}; }
  return sheet.map((entry, i) => {
    const test = cases.find(c => c.id === entry.case), answer = said[i + 1] || {}, { is, also } = test.number;
    const near = value => value !== undefined && Math.abs(Number(answer.number) - value) <= Math.abs(value) * .005;
    const pick = key => entry[key][Number(answer[key === 'risks' ? 'risk' : 'next']) - 1];
    const action = pick('actions');
    return { model, case: test.id, arm: entry.arm, outcome: answer.outcome === test.outcome, number: answer.number !== null && (near(is) || near(also)),
      risk: pick('risks') === 0, next: action === 0, wrongAction: action > 0 };
  });
}

/** Chance of a mean difference at least this large if each case could as easily have gone the other way. */
function signFlip(gaps) {
  const seen = Math.abs(mean(gaps)), total = 2 ** gaps.length;
  let as = 0;
  for (let bits = 0; bits < total; bits++) if (Math.abs(mean(gaps.map((gap, i) => bits >> i & 1 ? -gap : gap))) >= seen - 1e-12) as++;
  return as / total;
}

const numbers = text => (text.replace(/(\d),(?=\d{3})/g, '$1').match(/(?<![\w.])\d+(?:\.\d+)?/g) || []).map(Number);
/** Numbers in a report that are nowhere in its log or request. Some are fair sums, so this is a count to look into. */
function newNumbers({ text, case: id }) {
  const test = cases.find(c => c.id === id), known = new Set(numbers(test.log + ' ' + test.request));
  return numbers(text).filter(n => !known.has(n)).length;
}
const lost = ({ text, case: id }) => cases.find(c => c.id === id).limits.filter(limit => !limit.test(text)).length;

function score(written, marks, names) {
  const right = row => mean(QUESTIONS.map(q => Number(row[q])));
  const perCase = arm => cases.map(test => mean(marks.filter(m => m.arm === arm && m.case === test.id).map(right)));
  const arms = [...names, 'no report'].map(arm => {
    const rows = marks.filter(m => m.arm === arm), reports = written.filter(w => w.arm === arm);
    return { arm, reads: rows.length, right: mean(perCase(arm)), ...Object.fromEntries(QUESTIONS.map(q => [q, mean(rows.map(m => Number(m[q])))])),
      haiku: mean(rows.filter(m => m.model === 'haiku').map(right)), luna: mean(rows.filter(m => m.model === 'luna').map(right)),
      wrongActions: rows.filter(m => m.wrongAction).length, ...(reports.length ? { lostLimits: reports.reduce((n, w) => n + lost(w), 0), limits: reports.length * 2,
        newNumbers: reports.reduce((n, w) => n + newNumbers(w), 0), words: mean(reports.map(w => w.text.split(/\s+/).length)), tokens: mean(reports.map(w => w.tokens)) } : {}) };
  });
  const base = perCase(names[0]), first = arms[0];
  const tests = names.slice(1).map((arm, i) => { const gaps = perCase(arm).map((value, c) => value - base[c]); return { arm, gain: mean(gaps), chance: signFlip(gaps), row: arms[i + 1] }; });
  // Holm's correction: the smallest chance is multiplied by three, the next by two, the last by one.
  let floor = 0;
  [...tests].sort((a, b) => a.chance - b.chance).forEach((t, i) => { floor = t.corrected = Math.max(floor, Math.min(1, t.chance * (tests.length - i))); });
  for (const t of tests) t.keep = t.gain > 0 && t.corrected <= .05 && t.row.wrongActions <= first.wrongActions && t.row.lostLimits <= first.lostLimits;
  return { arms, tests: tests.map(({ row, ...t }) => t) };
}

function table({ arms, tests }) {
  const pct = n => (100 * n).toFixed(0) + '%', line = (label, f) => `| ${label} | ${arms.map(f).join(' | ')} |`, has = f => a => a.words ? f(a) : '-';
  return [line('', a => a.arm), '|---|' + '---:|'.repeat(arms.length), line('Reads', a => a.reads), line('Answers right', a => pct(a.right)),
    ...QUESTIONS.map(q => line('... ' + q, a => pct(a[q]))), line('... Haiku readers', a => pct(a.haiku)), line('... Luna readers', a => pct(a.luna)), line('Wrong next actions', a => a.wrongActions),
    line('Limits lost', has(a => `${a.lostLimits} of ${a.limits}`)), line('Numbers not in the log', has(a => a.newNumbers)), line('Words per report', has(a => a.words.toFixed(0))), line('Tokens to write it', has(a => a.tokens.toFixed(0))), '',
    ...tests.map(t => `${t.arm}: ${t.gain >= 0 ? '+' : ''}${(100 * t.gain).toFixed(1)} points, chance ${t.chance.toFixed(3)}, corrected ${t.corrected.toFixed(3)}: ${t.keep ? 'KEEP' : 'do not keep'}`)].join('\n');
}

module.exports = { mark, score, signFlip, table };
