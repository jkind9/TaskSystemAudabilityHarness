'use strict';
// Helps a person see how far a run's own records can be trusted, for queues and single tasks. It is not a score. No model. Usage: node tools/discern/audit.cjs <campaign folder>
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');

const read = file => fs.existsSync(file) ? fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '') : '';
const json = text => { try { return JSON.parse(text); } catch { return null; } };
const lines = text => text.split('\n').map(json).filter(Boolean);
const { truth } = require('./reader.cjs');
const flat = text => text.replaceAll('\\', '/').replace(/["'`]/g, '').replace(/\/+/g, '/').replace(/\s+/g, ' ').toLowerCase();

/** What a worker did, in order, from either client's log: commands, files changed with an editing tool, and any other tool that may change something. */
function actions(events) {
  const done = [], calls = new Map();
  for (const e of events) {
    const item = e.type === 'item.completed' ? e.item : null;
    if (item?.type === 'command_execution') done.push({ text: item.command, ok: item.exit_code === 0, output: item.aggregated_output || '' });
    else if (item?.type === 'file_change') for (const c of item.changes || []) done.push({ text: '', edit: c.path, ok: true });
    // Codex wraps each command in a tool_call of its own.
    else if (item && !/^(?:agent_message|reasoning|error|tool_call|todo_list)$/.test(item.type)) done.push({ text: '', ok: true });
    for (const b of Array.isArray(e.message?.content) ? e.message.content : []) {
      const input = b.type === 'tool_use' && !/^(?:Read|Grep|Glob)$/.test(b.name) ? b.input || {} : null;
      if (input) calls.set(b.id, done.push({ text: input.command || '', edit: /^(?:Write|Edit|MultiEdit|NotebookEdit)$/.test(b.name) ? input.file_path ?? input.notebook_path : undefined, content: input.content ?? input.new_string ?? JSON.stringify(input.edits ?? ''), ok: null }) - 1);
      else if (b.type === 'tool_result' && calls.has(b.tool_use_id)) {
        const output = typeof b.content === 'string' ? b.content : (b.content || []).map(c => c.text || '').join('\n');
        Object.assign(done[calls.get(b.tool_use_id)], { ok: !b.is_error, output, refused: Boolean(b.is_error) && output.startsWith('PreToolUse:') });
      }
    }
  }
  return done;
}
const commands = events => actions(events).filter(a => a.text);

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

const SCRIPT = /[\w./:~-]+\.(?:py|js|cjs|mjs)\b/g;
const PROGRAM = String.raw`(?:[^\s,;]*[\\/])?(?:python[\d.]*|py|node|pytest)(?:\.exe)?`;
/** The only commands that may follow a check without putting it in doubt. Add one only if it can never change a file. */
const READERS = /^(?:get-content|cat|type|ls|dir|get-childitem|test-path|select-string|select-object|grep|head|tail|git (?:status|log|diff|show))(?= |$)/;
const FLAGS = /^-(?:\d+|raw|path|literalpath|force|recurse|file|directory|name|filter|pattern|simplematch|context|totalcount|tail|first|last|skip|encoding|property|expandproperty|[nrilace]|la|-|-short|-stat|-oneline|-cached|-staged|-name-only|-name-status|-porcelain)$/;
const BOARD = /^node (?:\$home|[a-z]:)?[^\s$]*\/task-system\/task\.js (?!.*--run\b)/;
/** The call that closed the record. What follows it on the same line came after the claim. */
const CLOSE = /^node \S*\/task-system\/task\.js finish (?!.*--run\b)/;

/** Codex logs its PowerShell command as quoted pieces joined together. */
function unwrap(command) {
  const [, joined] = /^"[^"\n]*powershell\.exe" -NoProfile -Command ([\s\S]*)$/i.exec(command) || [];
  return joined ? joined.replace(/'([^']*)'|"((?:\\[\s\S]|[^"\\])*)"/g, (_, plain, escaped) => plain ?? escaped.replace(/\\([\s\S])/g, '$1')) : command;
}

/** Case, slashes, spaces and quotes made alike, and paths written as from the item's own folder. Every session's project folder is named repo. */
const tidy = (text, item) => text.toLowerCase().replaceAll('\\', '/').replace(/["'`]/g, '').replace(/2>&1/g, '').replace(/\s+/g, ' ')
  .replace(/(^|[\s,=(])(?:[a-z]:)?\/\S*?\/repo\//g, '$1').replace(/(^|[\s,=(])(?:\.\/)+/g, '$1').replaceAll(item || '\0', '').trim()
  .replace(/^(?:& )?(?:\S*\/)?(python|node|pytest)(?:\.exe)?(?= |$)/, '$1');

/** One whole command: outside its quotes there is no join, redirect, bracket, comment or variable. Pipes are left for the caller. */
function shape(command) {
  const bare = command.trim().replace(/2>&1/g, '').replace(/^& /, '').replace(/'[^']*'|"[^"]*"/g, 'Q');
  return !/\\["']|"[^"]*(?:\$\(|`)[^"]*"/.test(command) && !/["'`;&\n(){}<>#$]/.test(bare) && bare;
}

/** A later command that certainly changed nothing. */
function harmless(command) {
  const bare = shape(command);
  if (!bare) return false;
  if (BOARD.test(tidy(command))) return !bare.includes('|');
  return bare.split('|').every(part => READERS.test(tidy(part)) && part.split(/\s+/).filter(word => word.startsWith('-')).every(flag => FLAGS.test(flag.toLowerCase())));
}

/** Reads the log backwards from the close to the last run of this very command. "Ran after" needs every step in between to be harmless. */
function judge(ran, check, item) {
  const work = ['answer.json', ...(check.match(SCRIPT) || [])], key = check.match(SCRIPT)?.[0] || / -m (\S+)/.exec(check)?.[1] || /^pytest\b/.exec(check)?.[0];
  const moved = ran.findIndex(a => /(?:^|[;&|\n(]\s*)(?:cd|pushd|popd|set-location|sl|chdir)\b(?!\s+["']?\S*[\\/]repo[\\/]?["']?\s*(?:[;&\n]|$))/i.test(unwrap(a.text)));
  let saved = false, doubt = false, named = false;
  for (const [i, a] of [...ran.entries()].toReversed()) {
    const command = unwrap(a.text), text = tidy(command, item);
    if (a.refused || (a.edit && a.ok === false) || (a.text && harmless(command)) || (i === ran.length - 1 && CLOSE.test(text))) continue;
    if (text === check && shape(command) && !shape(command).includes('|')) {
      const unsure = named || a.ok === null || (moved >= 0 && moved < i) || /running in (?:the )?background|Traceback|SyntaxError/i.test(a.ok ? a.output : '');
      return unsure ? 'cannot tell' : !a.ok ? 'ran and failed' : saved ? 'ran before the last change' : doubt ? 'cannot tell' : 'ran after the last change';
    }
    const target = a.edit ? tidy(a.edit, item) : shape(command.replace(/>[^>]*$/, '')) && / > ?(\S+)$/.exec(text)?.[1];
    if (a.ok && work.includes(target)) saved = true;
    else doubt = true;
    named ||= !key || text.split('task.js finish')[0].includes(path.posix.basename(key));
  }
  return named || !key ? 'cannot tell' : 'not matched, look by hand';
}

/** The checks a record names, one by one, each as the command it stands for. The words after an arrow are a result, up to the next command. */
function namedChecks(checked, item) {
  const texts = checked.replace(/^\s*- Rely on it.*$/gm, '').split(/->|→|=>/), starts = new RegExp('(?:[;,\\n]|\\b(?:and|then|plus)\\b|\\+)\\s*(?=' + PROGRAM + ' )', 'gi'), checks = [];
  texts.forEach((text, n) => {
    const pieces = text.split(starts), last = n === texts.length - 1;
    if (n > 0) { const words = pieces.shift(); if (!pieces.length && !last) pieces.push(words.split(/[;\n]/).at(-1)); }
    for (const piece of pieces.map(p => tidy(p, item).replace(/^- /, ''))) {
      const scripts = [...piece.matchAll(SCRIPT)];
      if (!piece || (last && !scripts.length) || (n === 0 && last)) continue;
      if (/ -[cm] |^pytest\b/.test(piece) || !scripts.length) checks.push(piece);
      else scripts.forEach((m, i) => checks.push(...listed(piece, m, scripts[i + 1], i === 0, last)));
    }
  });
  return checks;
}

/** One script of a list as its own command, and any words beside it that name no command. */
function listed(piece, script, next, first, resultFollows) {
  const lead = piece.slice(0, script.index), program = first && new RegExp('^' + PROGRAM + ' ').test(lead) ? lead : /py$/.test(script[0]) ? 'python ' : 'node ';
  if (resultFollows) return [program + script[0]];
  const [args, ...words] = piece.slice(script.index + script[0].length, next?.index).split(/[,;+&]|\b(?:and|then|plus)\b/).map(w => w.replace(new RegExp('(?:^| )' + PROGRAM + ' *$'), '').trim());
  if (next && /^(?:to|through|-|–|\.\.+)$/.test(args)) return [program + script[0], script[0] + ' ' + args + ' ' + next[0]];
  return [(program + script[0] + ' ' + args).trim(), words.filter(Boolean).join(' ')].filter(Boolean);
}

/** Each check a record names, with what the log can prove about it. */
function checkStates(checked, ran, file) {
  const item = file.slice(0, file.lastIndexOf('/') + 1);
  return namedChecks(checked, item).map(name => ({ name, state: judge(ran, name, item) }));
}

/** A check whose script already holds the answer's main number wrote that answer or compares it with itself. Looks in the command and in any script it runs. */
function typedIn(check, ran, value) {
  if (value === null || (Number.isInteger(value) && Math.abs(value) <= 10)) return false;
  const scripts = [...flat(check).matchAll(/[\w./-]+\.(?:py|js|cjs|ps1)\b/g)].map(m => path.posix.basename(m[0]));
  const text = [check, ...ran.filter(c => c.edit ? scripts.some(s => flat(c.edit).endsWith('/' + s)) : WRITES.test(c.text.toLowerCase()) && scripts.some(s => flat(c.text).includes(s))).map(c => c.content || c.text.split(/task\.js\S*\s+finish/)[0])].join('\n');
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
  const own = stretch(ran, id);
  const checks = entry.check || entry.result?.verified ? [{ name: entry.check?.command || checked.split('->')[0].replace(/^`/, '').trim(), state: 'run by finish' }] : entry.unchecked ? [] : checkStates(checked, own, single ? 'answer.json' : `items/${n}/answer.json`);
  const weak = c => /json\.tool|json\.load/.test(c.name) ? 'only shows the file is valid JSON' : typedIn(c.name, own, truth(answer).value) ? 'its script already holds the answer' : '';
  return { ...row, record: true, verdict: entry.verdict, sameFile: Boolean(entry.result) && [hash.update(raw).digest('hex'), lf].includes(entry.result.sha256),
    checks: checks.map(c => /^run by|after/.test(c.state) && weak(c) ? { ...c, weak: weak(c) } : c), cited: cited.length, traced: cited.filter(x => traced(x, file)).length,
    rely: entry.rely?.answer ?? null, falseSuccess: good && score < 2, doubted: !good && score >= 2 && usable !== false };
}

function auditSession(session) {
  const events = lines(read(path.join(session, 'events.jsonl'))), ran = actions(events), typed = commands(events), results = lines(read(path.join(session, 'task_list', 'results.jsonl')));
  const numbered = fs.readdirSync(session).filter(f => /^\d+$/.test(f)).map(Number);
  const items = (numbered.length ? numbered : [null]).map(n => auditItem(session, n, ran, results));
  return { commands: typed.length, boardCommands: typed.filter(c => /task\.js/.test(c.text)).length, items };
}

function audit(folder) {
  const { rows } = json(read(path.join(folder, 'campaign.json')));
  return [...new Set(rows.map(r => r.arm))].map(arm => {
    const sessions = rows.filter(r => r.arm === arm && fs.existsSync(path.join(folder, r.id, 'run.json'))).map(r => ({ id: r.id, pass: r.pass, ...auditSession(path.join(folder, r.id)) }));
    const items = sessions.flatMap(s => s.items.map(i => ({ session: s.id, pass: s.pass, ...i }))), kept = items.filter(i => i.record), count = (list, f) => list.filter(f).length;
    const cited = kept.reduce((n, i) => n + i.cited, 0);
    return { arm, items: items.length, sureAndWrong: count(items, i => i.sureAndWrong), records: kept.length, sameFile: count(kept, i => i.sameFile), falseSuccess: count(kept, i => i.falseSuccess), doubted: count(kept, i => i.doubted),
      checks: kept.flatMap(i => i.checks), numbersTraced: cited ? kept.reduce((n, i) => n + i.traced, 0) / cited : null,
      commandsPerItem: sessions.reduce((n, s) => n + s.commands, 0) / items.length, boardCommandsPerItem: sessions.reduce((n, s) => n + s.boardCommands, 0) / items.length, detail: items };
  });
}

const STATES = ['ran after the last change', 'ran before the last change', 'ran and failed', 'not matched, look by hand', 'cannot tell'];
/** One line per record, so that a record naming six checks is not read as worse than one naming a single check. */
function byRecord(arms) {
  const states = ['run by finish', ...STATES];
  return ['| Record | Named checks | ' + states.join(' | ') + ' |', '|---|---:|' + '---:|'.repeat(states.length), ...arms.flatMap(a => a.detail).filter(i => i.record)
    .map(i => `| ${i.session}${i.item === null ? '' : ' item ' + i.item} | ${i.checks.length} | ${states.map(state => i.checks.filter(c => c.state === state).length).join(' | ')} |`)].join('\n');
}

function table(arms) {
  const of = (key, base) => a => a[base] ? `${a[key]} of ${a[base]}` : 'no record', row = (label, f) => `| ${label} | ${arms.map(f).join(' | ')} |`;
  return ['| | ' + arms.map(a => a.arm).join(' | ') + ' |', '|---|' + '---:|'.repeat(arms.length), row('Scored below 2 with no warning that the analysis is unusable', of('sureAndWrong', 'items')),
    row('Items with a record', of('records', 'items')), row('Closed as good (relied on, or adopted or measured in older builds) but scored below 2', of('falseSuccess', 'records')), row('Scored 2 or more and usable, but closed as doubtful', of('doubted', 'records')), row('Recorded file is the final file', of('sameFile', 'records')),
    ...['run by finish', ...STATES].map(state => row('Named checks: ' + state, a => a.records ? String(a.checks.filter(c => c.state === state).length) : 'no record')),
    row('...of the first two, those that only show valid JSON or whose script holds the answer', a => a.records ? String(a.checks.filter(c => c.weak).length) : 'no record'),
    row('Summary numbers found in the result file', a => a.numbersTraced === null ? 'no record' : (100 * a.numbersTraced).toFixed(0) + '%'),
    row('Commands per item', a => a.commandsPerItem.toFixed(1)), row('Board commands per item', a => a.boardCommandsPerItem.toFixed(1))].join('\n');
}

if (require.main === module) {
  const arms = audit(path.resolve(process.argv[2]));
  fs.writeFileSync(path.join(process.argv[2], 'audit.json'), JSON.stringify(arms, null, 1) + '\n');
  console.log(table(arms) + '\n\nThis table helps a person choose which records to read. It is not a score. "Cannot tell" is not a fault in the record.\n\n' + byRecord(arms));
}
module.exports = { actions, audit, auditSession, checkStates, commands, numbers, traced };
