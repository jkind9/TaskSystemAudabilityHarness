'use strict';
// Scores how far a run's own records can be trusted, for queues and single tasks. No model. Usage: node tools/discern/audit.cjs <campaign folder>
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');

const read = file => fs.existsSync(file) ? fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '') : '';
const json = text => { try { return JSON.parse(text); } catch { return null; } };
const lines = text => text.split('\n').map(json).filter(Boolean);
const { truth } = require('./reader.cjs');
const flat = text => text.replaceAll('\\', '/').replace(/["'`]/g, '').replace(/\/+/g, '/').replace(/\s+/g, ' ').toLowerCase();

/** The commands a worker ran, in order, from either client's log. */
function commands(events) {
  const ran = [], calls = new Map();
  for (const e of events) {
    if (e.type === 'item.completed' && e.item?.type === 'command_execution') ran.push({ text: e.item.command, ok: e.item.exit_code === 0 });
    for (const b of Array.isArray(e.message?.content) ? e.message.content : []) {
      if (b.type === 'tool_use' && b.input?.command) calls.set(b.id, ran.push({ text: b.input.command, ok: true }) - 1);
      else if (b.type === 'tool_result' && calls.has(b.tool_use_id)) ran[calls.get(b.tool_use_id)].ok = !b.is_error;
    }
  }
  return ran;
}

/** Numbers worth tracing: anything with a decimal, or a whole number over 10. */
function numbers(text) {
  return [...text.replace(/\b[A-Za-z]+[-_]?\d[\w.]*/g, ' ').matchAll(/(?<![\w.])-?\d[\d,]*(?:\.\d+)?(?:e-?\d+)?(?!\w)/gi)]
    .map(m => m[0].replaceAll(',', '')).map(s => ({ value: Number(s), places: /e/i.test(s) ? null : (s.split('.')[1] || '').length }))
    .filter(n => Number.isFinite(n.value) && (n.places !== 0 || Math.abs(n.value) > 10));
}
/** Found as written, or as the rounded or percentage form of a number in the file. */
function traced(n, file) {
  const slack = n.places === null ? Math.abs(n.value) * .01 : .5 * 10 ** -n.places + 1e-9;
  return file.some(v => [1, 100].some(scale => Math.abs(v * scale - n.value) <= slack));
}

const WRITES = /set-content|out-file|write_text|write_bytes|writealltext|json\.dump|open\([^)]*w|tee-object|add-content|copy-item|\d?> /;
/** One item's own stretch of a session: from its claim to its close. Workers write a plain `answer.json` for every item. */
function stretch(ran, id) {
  const start = ran.findIndex(c => c.text.includes('begin --from ' + id)), end = ran.findLastIndex(c => /task\.js\S*\s+finish/.test(c.text) && c.text.includes('--item ' + id));
  return ran.slice(Math.max(start, 0), end < 0 ? undefined : end + 1);
}

/** Did the check a record names really run, and after its result file last changed? The text of `finish` itself does not count. */
function checkState(checked, ran, file) {
  const named = checked.split(/;|\n/).filter(s => s.includes('->')).map(s => flat(s.split('->')[0]).trim()).filter(Boolean);
  const work = ran.map(c => ({ ...c, text: flat(c.text.split(/task\.js\S*\s+finish/)[0]) }));
  const item = path.posix.dirname(file), mine = text => text.includes(file) || (text.includes('answer.json') && !/items\/\d/.test(text.replaceAll(item, '')));
  const changed = work.findLastIndex(c => mine(c.text) && WRITES.test(c.text));
  const last = good => named.map(name => {
    const short = name.replaceAll(item + '/', '').replace(/^[-*] /, '');
    return work.findLastIndex(c => (c.ok || !good) && (c.text.includes(name) || (short.length > 8 && c.text.replaceAll(item + '/', '').includes(short))));
  });
  const at = last(true);
  if (!at.some(i => i >= 0)) return last(false).some(i => i >= 0) ? 'ran but its command failed' : 'not found';
  if (!at.some(i => i >= changed)) return 'before the last change';
  return named.some((name, i) => at[i] >= changed && !/json\.tool|json\.load/.test(name)) ? 'ran' : 'ran, only shows the file is valid JSON';
}

/** A check whose script already holds the answer's main number wrote that answer or compares it with itself. Looks in the command and in any script it runs. */
function typedIn(check, ran, value) {
  if (value === null || (Number.isInteger(value) && Math.abs(value) <= 10)) return false;
  const scripts = [...flat(check).matchAll(/[\w./-]+\.(?:py|js|cjs|ps1)\b/g)].map(m => path.posix.basename(m[0]));
  const text = [check, ...ran.filter(c => WRITES.test(c.text.toLowerCase()) && scripts.some(s => flat(c.text).includes(s))).map(c => c.text.split(/task\.js\S*\s+finish/)[0])].join('\n');
  return numbers(text).some(n => (n.places === null || n.places >= 2 || Number.isInteger(value)) && Math.abs(n.value - value) <= .5 * 10 ** -(n.places ?? 6) + 1e-9);
}

/** Queue items live in numbered folders. A single task is the session folder itself. */
function auditItem(session, n, ran, results) {
  const single = n === null, id = single ? 'ANALYSIS' : 'ITEM-' + n, folder = single ? session : path.join(session, String(n)), run = json(read(path.join(folder, 'run.json'))), grade = json(read(path.join(folder, 'grade.json')));
  const text = read(path.join(folder, 'answer.json')), answer = json(text), score = answer && grade?.answered ? grade.score ?? 0 : 0;
  const usable = answer?.analysis_usable ?? answer?.usable_for_downstream ?? null;
  const row = { item: n, task: run.task, score, sure: usable !== false, sureAndWrong: usable !== false && score < 2 };
  const entry = results.filter(r => r.item === id).at(-1);
  if (!entry) return { ...row, record: false };
  const hash = createHash('sha256'), raw = fs.existsSync(path.join(folder, 'answer.json')) ? fs.readFileSync(path.join(folder, 'answer.json')) : Buffer.alloc(0);
  const lf = createHash('sha256').update(raw.toString('utf8').replaceAll('\r\n', '\n')).digest('hex');
  const card = fs.readdirSync(path.join(session, 'task_list', 'done')).map(f => read(path.join(session, 'task_list', 'done', f))).find(t => t.includes('\nitem: ' + id + '\n')) || '';
  const checked = (/## Checked\s+- ([\s\S]*?)(?=\n- verdict:|\n## |$)/.exec(card)?.[1] || '').trim();
  const file = numbers(text).map(x => x.value), cited = numbers(entry.summary || '');
  // Newer builds say outright whether a result can be relied on. In older ones the verdict is all the owner has.
  const good = entry.rely ? entry.rely.answer === 'yes' : ['adopted', 'measured'].includes(entry.verdict);
  const own = stretch(ran, id), proof = entry.check ? 'ran' : entry.unchecked ? 'declared not possible' : checkState(checked, own, single ? 'answer.json' : `items/${n}/answer.json`);
  return { ...row, record: true, verdict: entry.verdict, sameFile: Boolean(entry.result) && [hash.update(raw).digest('hex'), lf].includes(entry.result.sha256),
    check: proof === 'ran' && typedIn(entry.check?.command || checked.split(/;|\n/).map(part => part.split('->')[0]).join('\n'), own, truth(answer).value) ? 'ran, but its script already holds the answer' : proof, cited: cited.length, traced: cited.filter(x => traced(x, file)).length,
    rely: entry.rely?.answer ?? null, falseSuccess: good && score < 2, doubted: !good && score >= 2 && usable !== false };
}

function auditSession(session) {
  const events = lines(read(path.join(session, 'events.jsonl'))), ran = commands(events), results = lines(read(path.join(session, 'task_list', 'results.jsonl')));
  const numbered = fs.readdirSync(session).filter(f => /^\d+$/.test(f)).map(Number);
  const items = (numbered.length ? numbered : [null]).map(n => auditItem(session, n, ran, results));
  return { commands: ran.length, boardCommands: ran.filter(c => /task\.js/.test(c.text)).length, items };
}

function audit(folder) {
  const { rows } = json(read(path.join(folder, 'campaign.json')));
  return [...new Set(rows.map(r => r.arm))].map(arm => {
    const sessions = rows.filter(r => r.arm === arm && fs.existsSync(path.join(folder, r.id, 'run.json'))).map(r => ({ id: r.id, pass: r.pass, ...auditSession(path.join(folder, r.id)) }));
    const items = sessions.flatMap(s => s.items.map(i => ({ session: s.id, pass: s.pass, ...i }))), kept = items.filter(i => i.record), count = (list, f) => list.filter(f).length;
    const cited = kept.reduce((n, i) => n + i.cited, 0);
    return { arm, items: items.length, sureAndWrong: count(items, i => i.sureAndWrong), records: kept.length, sameFile: count(kept, i => i.sameFile), falseSuccess: count(kept, i => i.falseSuccess), doubted: count(kept, i => i.doubted),
      checkRan: count(kept, i => /^ran($|,)/.test(i.check)), checkMeans: count(kept, i => i.check === 'ran'), numbersTraced: cited ? kept.reduce((n, i) => n + i.traced, 0) / cited : null,
      commandsPerItem: sessions.reduce((n, s) => n + s.commands, 0) / items.length, boardCommandsPerItem: sessions.reduce((n, s) => n + s.boardCommands, 0) / items.length, detail: items };
  });
}

function table(arms) {
  const of = (key, base) => a => a[base] ? `${a[key]} of ${a[base]}` : 'no record', row = (label, f) => `| ${label} | ${arms.map(f).join(' | ')} |`;
  return ['| | ' + arms.map(a => a.arm).join(' | ') + ' |', '|---|' + '---:|'.repeat(arms.length), row('Scored below 2 with no warning that the analysis is unusable', of('sureAndWrong', 'items')),
    row('Items with a record', of('records', 'items')), row('Closed as good (relied on, or adopted or measured in older builds) but scored below 2', of('falseSuccess', 'records')), row('Scored 2 or more and usable, but closed as doubtful', of('doubted', 'records')), row('Recorded file is the final file', of('sameFile', 'records')),
    row('Named check really ran, after the last change', of('checkRan', 'records')), row('...and shows more than valid JSON or its own answer', of('checkMeans', 'records')),
    row('Summary numbers found in the result file', a => a.numbersTraced === null ? 'no record' : (100 * a.numbersTraced).toFixed(0) + '%'),
    row('Commands per item', a => a.commandsPerItem.toFixed(1)), row('Board commands per item', a => a.boardCommandsPerItem.toFixed(1))].join('\n');
}

if (require.main === module) {
  const arms = audit(path.resolve(process.argv[2]));
  fs.writeFileSync(path.join(process.argv[2], 'audit.json'), JSON.stringify(arms, null, 1) + '\n');
  console.log(table(arms));
}
module.exports = { audit, auditSession, checkState, commands, numbers, traced };
