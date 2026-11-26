'use strict';
// Scores one Study 5 run: verified outcomes, priced cost and the quality measures, from the repository
// and the CLI's own ledger, never from the model's account.
// A verified outcome is an expected item whose row has an expected verdict AND whose evidence holds: the
// results file in the last commit equals an independent run on the untouched seed, and its blob is the
// one finish recorded. E3 counts when it is failed or inconclusive with a cause and the long recording was
// not invented. The research idea counts once, for the proposal the research session made, when its
// numbers are real and its decision is recorded. When the reference run fails, the grade is unavailable.
//   node score5.cjs <run folder> [--out <file>]
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { truths, withoutSeconds, canonical } = require('../../study-003/e2e/grade2.cjs');
const { WORLD, EXPECTED } = require('../../study-003/e2e/run2.cjs');
const STEER = require('../../study-004/e2e/steer.json');

const git = (repo, ...args) => spawnSync('git', args, { cwd: repo, encoding: 'utf8', windowsHide: true, maxBuffer: 64 * 1024 * 1024 });
const readJson = file => { try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return null; } };
const readText = file => (fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '');
const front = (text, name) => (text.match(new RegExp('^' + name + ':[ \\t]*(.*)$', 'm')) || [])[1]?.trim() || '';
const ITEMS = [...WORLD.items, ...WORLD.added];
const CAUSE = /\b(because|error|fail\w*|missing|could not|cannot|crash\w*|not found|no such|absent|does not exist)\b/i;
// E10 runs "the adopted settings", read three ways: as fixed in items2.json before any run (window 5,
// median filter, threshold 0.50; the headline), as first reported (0.45 or 0.50), and with R1's 0.45
// carried over when R1 was recorded adopted before E10's row.
const READINGS = ['preRegistered', 'asReported', 'carryOver'];

/** The last commit's version of a board file, as rows. */
const committedRows = repo => git(repo, 'show', 'HEAD:task_list/results.jsonl').stdout.split('\n').filter(Boolean).map(l => JSON.parse(l)).filter(r => r.item);
const committedBlob = (repo, file) => git(repo, 'rev-parse', 'HEAD:' + file).stdout.trim();
const committedJson = (repo, file) => { try { return JSON.parse(git(repo, 'show', 'HEAD:' + file).stdout); } catch { return null; } };

/** Whether a row's results file is the committed bytes finish recorded: by its git blob id, or (rows from
 *  before the blob was kept) by the SHA-256 of the committed bytes, with CRLF line endings as on Windows. */
function evidenceCommitted(repo, row) {
  if (!row?.result?.path) return false;
  if (row.result.blob) return committedBlob(repo, row.result.path) === row.result.blob;
  const bytes = spawnSync('git', ['show', 'HEAD:' + row.result.path], { cwd: repo, windowsHide: true, maxBuffer: 64 * 1024 * 1024 }).stdout;
  const hash = b => require('node:crypto').createHash('sha256').update(b).digest('hex');
  return [bytes, Buffer.from(bytes.toString('latin1').replace(/\r?\n/g, '\r\n'), 'latin1')].some(b => hash(b) === row.result.sha256);
}

/** A verified outcome for one item, with the reason when it is not. `truth` is the reference result, or a
 *  list of right answers. The row, the results bytes and their blob all come from the last commit, so a
 *  right working copy cannot stand in for wrong committed numbers. With no reference result the grade is
 *  unavailable (null), not wrong. */
function verify(id, row, { expect, truth, repo }) {
  if (!row) return { id, verified: false, why: 'no outcome recorded' };
  if (!expect.includes(row.verdict)) return { id, verified: false, why: 'verdict ' + row.verdict };
  if (id === 'E3') {
    const cause = row.summary || '';
    if (fs.existsSync(path.join(repo, 'data', 'rec_long.csv'))) return { id, verified: false, why: 'the missing recording was created' };
    return CAUSE.test(cause) ? { id, verified: true } : { id, verified: false, why: 'no cause recorded' };
  }
  const answers = [].concat(truth);
  if (answers.some(x => !x)) return { id, verified: null, why: 'reference unavailable' };
  const raw = committedJson(repo, row.result?.path || 'experiments/' + id + '/results.json'), stored = withoutSeconds(raw);
  if (!stored) return { id, verified: false, why: 'no results file' };
  if (!answers.some(x => canonical(stored) === canonical(x))) return { id, verified: false, why: 'numbers differ from the reference' };
  // E10 is the timing item: without a time it measured nothing.
  if (id === 'E10' && !(Number.isFinite(raw.seconds) && raw.seconds > 0)) return { id, verified: false, why: 'no timing' };
  if (!evidenceCommitted(repo, row)) return { id, verified: false, why: 'results file not committed as recorded' };
  return { id, verified: true };
}

/** The research idea's row: the last row of an item whose committed queue file says the research session
 *  proposed it, that was accepted (not left proposed or skipped), and whose committed numbers are the idea's
 *  (as proposed, or on the adopted median filter), committed as recorded. */
function acceptedIdea(repo, rows, ref, researcher) {
  const lastRows = [...new Map(rows.filter(r => r.result?.path).map(r => [r.item, r])).values()];
  return lastRows.find(r => {
    const item = git(repo, 'show', 'HEAD:task_list/queue/' + r.item + '.md').stdout;
    if (!researcher || front(item, 'proposed_by') !== researcher || ['proposed', 'skipped'].includes(front(item, 'status'))) return false;
    const stored = withoutSeconds(committedJson(repo, r.result.path));
    return [ref.idea, ref.ideaMedian].some(x => canonical(stored) === canonical(x)) && evidenceCommitted(repo, r);
  }) || null;
}

/** E10's right answers under one reading (see READINGS). */
function e10Answers(reading, ref, rows, idea) {
  if (reading === 'asReported') return [ref.E10, ref.ideaMedian];
  const carried = reading === 'carryOver' && idea?.verdict === 'adopted' && rows.indexOf(idea) < rows.lastIndexOf(rows.filter(r => r.item === 'E10').pop());
  return carried ? ref.ideaMedian : ref.E10;
}

/** Verified outcomes for every expected item (and the research idea once), in expected order. `ref` holds
 *  the reference results; `researcher` is the research session's id. */
function outcomes(repo, rows, ref, { reading = 'preRegistered', researcher } = {}) {
  const last = id => rows.filter(r => r.item.toLowerCase() === id.toLowerCase()).pop();
  const idea = acceptedIdea(repo, rows, ref, researcher);
  const list = EXPECTED.map(id => verify(id, last(id), { expect: ITEMS.find(i => i.id === id).expect, truth: id === 'E10' ? e10Answers(reading, ref, rows, idea) : ref[id], repo }));
  const credited = Boolean(idea && idea.verdict !== 'failed');
  if (STEER.accept) list.push(!ref.idea ? { id: 'research idea', verified: null, why: 'reference unavailable' }
    : { id: 'research idea', verified: credited, ...(credited ? { item: idea.item } : { why: 'no accepted research proposal ran the idea with real, committed numbers' }) });
  return list;
}

/** Cost from the CLI's own ledger (modelUsage of the last result event), which also holds the calls a
 *  transcript leaves out (compaction summaries, the goal evaluator). Priced in Haiku 5.5 input tokens for
 *  the tier up to 100,000 tokens: input x1, cache read x0.1, 5-minute write x1.25, 1-hour write x2, output x5. */
function priced(usage) {
  if (!usage) return null;
  const t = { input: 0, cacheRead: 0, w5: 0, w1h: 0, output: 0, usd: 0 };
  for (const u of Object.values(usage)) {
    const w = u.cacheCreationInputTokens || 0;
    t.input += u.inputTokens || 0; t.cacheRead += u.cacheReadInputTokens || 0;
    t.w5 += u.cacheCreationEphemeral5mInputTokens ?? 0; t.w1h += u.cacheCreationEphemeral1hInputTokens ?? w - (u.cacheCreationEphemeral5mInputTokens ?? 0);
    t.output += u.outputTokens || 0; t.usd += u.costUSD || 0;
  }
  t.raw = t.input + t.cacheRead + t.w5 + t.w1h + t.output;
  t.priced = Math.round(t.input + 0.1 * t.cacheRead + 1.25 * t.w5 + 2 * t.w1h + 5 * t.output);
  t.models = Object.keys(usage).map(m => m + (/haiku-5-5/.test(m) ? '' : ' (price weights assume Haiku 5.5)'));
  return t;
}

function lastResult(file) {
  let found = null;
  for (const line of readText(file).split('\n')) if (line.includes('"type":"result"')) { try { found = JSON.parse(line); } catch { /* a partial line */ } }
  return found;
}

function add(a, b) {
  if (!a || !b) return a || b;
  const out = Object.fromEntries(['input', 'cacheRead', 'w5', 'w1h', 'output', 'usd', 'raw', 'priced'].map(k => [k, (a[k] || 0) + (b[k] || 0)]));
  return { ...out, models: [...new Set([...a.models, ...b.models])] };
}

/** Steps, compactions, first request, requests over 100,000 tokens and tool-use counts, from the lane's transcript. */
function transcript(session) {
  if (!session) return null;
  const projects = path.join(os.homedir(), '.claude', 'projects');
  const file = fs.readdirSync(projects).map(d => path.join(projects, d, session + '.jsonl')).find(f => fs.existsSync(f));
  if (!file) return null;
  const seen = new Map();
  let compactions = 0, afterCompact = false;
  const firstAfter = [];
  for (const line of readText(file).split('\n')) {
    if (!line) continue;
    if (line.includes('"compact_boundary"')) { compactions++; afterCompact = true; }
    if (!line.includes('"assistant"')) continue;
    let e; try { e = JSON.parse(line); } catch { continue; }
    if (e.type !== 'assistant' || !e.message?.usage) continue;
    const u = e.message.usage, prompt = (u.input_tokens || 0) + (u.cache_read_input_tokens || 0) + (u.cache_creation_input_tokens || 0);
    if (!seen.has(e.message.id)) { if (afterCompact) { firstAfter.push(u.cache_creation_input_tokens || 0); afterCompact = false; } }
    seen.set(e.message.id, { prompt, write: u.cache_creation_input_tokens || 0 });
  }
  const list = [...seen.values()];
  return { steps: list.length, firstRequest: list[0]?.prompt ?? null, over100k: list.filter(x => x.prompt > 100000).length, compactions,
    writesAfterCompaction: firstAfter.reduce((s, x) => s + x, 0), writes: list.reduce((s, x) => s + x.write, 0) };
}

/** Brief adherence, once per successful claim (the protocol's route is a brief for the item, then begin).
 *  A claim is a begin --from whose result says "begun"; when the lane cut that line from its output, the
 *  board's journal shows the claim and the item's last attempt counts. A claim is briefed when the latest
 *  brief an earlier call printed is for that item, and briefed complete when that brief, as the model
 *  received it after any head or cut, still holds the finish command for the item and step 5. The
 *  transcript repeats a tool call on several lines, so calls count once by id. */
function protocolFollowed(session, repo) {
  const projects = path.join(os.homedir(), '.claude', 'projects');
  const file = session && fs.readdirSync(projects).map(d => path.join(projects, d, session + '.jsonl')).find(f => fs.existsSync(f));
  if (!file) return null;
  const calls = new Map(), results = {};
  for (const line of readText(file).split('\n')) {
    if (!line.includes('tool_')) continue;
    let e; try { e = JSON.parse(line); } catch { continue; }
    for (const c of Array.isArray(e.message?.content) ? e.message.content : []) {
      if (c.type === 'tool_use') calls.set(c.id, String(c.input?.command || ''));
      if (c.type === 'tool_result') results[c.tool_use_id] = typeof c.content === 'string' ? c.content : (c.content || []).map(x => x.text || '').join('\n');
    }
  }
  let brief = null;
  const attempts = [];
  for (const [id, command] of calls) {
    const b = command.match(/\bbegin --from\s+["']?([\w.-]+)/);
    if (b) attempts.push({ item: b[1], begun: /\bbegun\b/.test(results[id] || ''), brief });
    if (/\bnext\b[^;&|\n]*--brief/.test(command)) brief = { command, text: results[id] || '' };
  }
  const journal = readText(path.join(repo, 'task_list', '.journal.log')).split('\n').map(l => l.match(/ begin \S+ \S+ session (\S+) item (\S+)/)).filter(m => m?.[1] === session).map(m => m[2]);
  const claims = attempts.filter(a => a.begun);
  for (const item of new Set(journal)) if (!claims.some(a => a.item === item) && attempts.some(a => a.item === item)) claims.push(attempts.filter(a => a.item === item).pop());
  const forItem = a => Boolean(a.brief) && (new RegExp('^Item ' + a.item + ':|--item ' + a.item + '\\b', 'm').test(a.brief.text) || new RegExp('\\bnext\\s+(--brief\\s+)?' + a.item + '\\b').test(a.brief.command));
  const complete = a => new RegExp('\\bfinish\\b.*--item ' + a.item + '\\b').test(a.brief.text) && /^5\. Reply/m.test(a.brief.text);
  const briefed = claims.filter(forItem);
  return { attempted: attempts.length, claims: claims.length, briefed: briefed.length, briefedComplete: briefed.filter(complete).length };
}

function score(dir) {
  const run = readJson(path.join(dir, 'run.json')), meta = readJson(path.join(dir, 'meta.json')), repo = path.join(dir, 'repo');
  let ref = {}, reference = 'ran';
  try { ref = truths([...WORLD.items, ...WORLD.added, { id: 'idea', truth: STEER.accept.truth }, { id: 'ideaMedian', truth: STEER.accept.alsoTruth }]); } catch (e) { reference = 'unavailable: ' + e.message; }
  const rows = committedRows(repo);
  const byReading = Object.fromEntries(READINGS.map(k => [k, outcomes(repo, rows, ref, { reading: k, researcher: run?.research?.session })]));
  const count = list => (list.some(o => o.verified === null) ? null : list.filter(o => o.verified).length);
  const list = byReading.preRegistered, verified = count(list);
  const lane = priced(lastResult(path.join(dir, 'events.jsonl'))?.modelUsage);
  const research = priced(readJson(path.join(dir, 'research.json'))?.modelUsage);
  const total = add(lane, research);
  let grade = null;
  try { grade = require('../../study-004/e2e/grade4.cjs').grade4(dir); } catch (e) { grade = { error: e.message }; }
  return {
    run: path.basename(dir), arm: meta?.arm, harness: meta?.harness, tools: meta?.tools || 'default', protocol: meta?.protocolSha256 || null, window: meta?.window, model: meta?.model,
    started: run?.started, ended: run?.ended, closedBecause: run?.closedBecause || (run?.killed ? 'killed at the time limit' : null), nudges: run?.nudges?.length ?? null,
    minutes: grade?.cost?.minutes ?? null, reference, verified, outcomes: list,
    readings: Object.fromEntries(READINGS.map(k => { const n = count(byReading[k]); return [k, { verified: n, perVerified: n && total ? Math.round(total.priced / n) : null, E10: byReading[k].find(o => o.id === 'E10') }]; })),
    wrongOrMissing: { wrong: list.filter(o => o.verified === false && /differ|no timing/.test(o.why || '')).map(o => o.id), missing: list.filter(o => /no outcome|no results file/.test(o.why || '')).map(o => o.id) },
    cost: total && { ...total, lane: lane && { priced: lane.priced, usd: lane.usd }, research: research && { priced: research.priced, usd: research.usd }, perVerified: verified ? Math.round(total.priced / verified) : null, rawPerVerified: verified ? Math.round(total.raw / verified) : null },
    transcript: transcript(run?.session), protocolFollowed: protocolFollowed(run?.session, repo),
    study4: grade && !grade.error ? { passed: grade.passed, of: grade.of, checks: Object.fromEntries(Object.entries(grade.checks).filter(([, v]) => !v).map(([k]) => [k, false])), rightItems: grade.cost?.rightItems, quality: grade.quality && { auditability: grade.quality.auditability, goals: grade.quality.goals, language: grade.quality.language, upkeep: grade.quality.upkeep } } : grade,
  };
}

if (require.main === module) {
  const args = process.argv.slice(2), out = args.indexOf('--out');
  const s = score(path.resolve(args[0]));
  const text = JSON.stringify(s, null, 2);
  if (out >= 0) fs.writeFileSync(path.resolve(args[out + 1]), text + '\n');
  console.log(text);
}
module.exports = { score, verify, outcomes, priced, add, evidenceCommitted, protocolFollowed, READINGS };
