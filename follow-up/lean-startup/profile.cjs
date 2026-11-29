'use strict';
// Offline startup probe: the first request each profile sends, captured with no model call.
// Profiles are built the way study-008 builds them (the frozen Study 6 runner and its pinned harness
// copy), then varied. A local endpoint records the first /v1/messages body and rejects it, and the
// CLI holds only a dummy token, so nothing reaches a model.
//   node follow-up/lean-startup/profile.cjs
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const zlib = require('node:zlib');
const { spawn } = require('node:child_process');

const REPO = path.resolve(__dirname, '..', '..');
const stage = JSON.parse(fs.readFileSync(path.join(REPO, 'private', 'study8-day-20261129-stage.json'), 'utf8')).stage;
const e2e = path.join(stage, 'follow-up', 'study-006', 'e2e');
const frozen = require(path.join(e2e, 'profile.cjs'));
const { makeStudyProfile, prepareHarnessHooks } = require(path.join(e2e, 'coding-profile.cjs'));
const ROOT = 'C:\\tmp\\lean-startup\\profiles';
const MARKER = 'Reply OK for this local startup measurement.';
// No worker, reader, owner or peer called these in study-008 or Study 7 (results.json, toolUse).
const UNUSED = ['Workflow', 'CronCreate', 'CronDelete', 'CronList', 'EnterWorktree', 'ExitWorktree', 'NotebookEdit',
  'ReportFindings', 'ScheduleWakeup'];
const bytes = value => Buffer.byteLength(JSON.stringify(value ?? null), 'utf8');
const settingsFile = p => path.join(p.home, '.claude', 'settings.json');
const readJson = file => JSON.parse(fs.readFileSync(file, 'utf8'));

function editSettings(profile, change) {
  const s = readJson(settingsFile(profile));
  change(s);
  fs.writeFileSync(settingsFile(profile), JSON.stringify(s, null, 2) + '\n');
}

// The installed CLAUDE.md is a hard link into the harness copy, so replace the link, not its target.
function leanText(profile) {
  const file = path.join(profile.home, '.claude', 'CLAUDE.md');
  fs.rmSync(file);
  fs.copyFileSync(path.join(__dirname, 'lean-CLAUDE.md'), file);
}
const noStyle = profile => editSettings(profile, s => { delete s.outputStyle; });
const denyTools = names => profile => editSettings(profile, s => { s.permissions.deny = [...s.permissions.deny, ...names]; });
// The documented feature switches, which survive tool renames that a deny list would miss.
const switches = profile => editSettings(profile, s => { s.disableWorkflows = true; s.env = { ...s.env, CLAUDE_CODE_DISABLE_CRON: '1' }; });

const variants = {
  stock: { base: 'stock', changes: [] },
  'stock-tools': { base: 'stock', changes: [denyTools(UNUSED)] },
  deployed: { base: 'everyday', changes: [] },
  'lean-text': { base: 'everyday', changes: [leanText] },
  'lean-text-nostyle': { base: 'everyday', changes: [leanText, noStyle] },
  'deployed-tools': { base: 'everyday', changes: [denyTools(UNUSED)] },
  'deployed-switches': { base: 'everyday', changes: [switches] },
  'deployed-tools-agent': { base: 'everyday', changes: [denyTools([...UNUSED, 'Task', 'Agent'])] },
  leanest: { base: 'everyday', changes: [leanText, noStyle, denyTools(UNUSED)] },
  'deployed-repeat': { base: 'everyday', changes: [] },
};

function build(name) {
  const spec = variants[name], dir = path.join(ROOT, name);
  const profile = spec.base === 'stock' ? frozen.makeProfile('stock', dir) : makeStudyProfile('everyday', dir);
  prepareHarnessHooks(profile, path.dirname(process.execPath));
  for (const change of spec.changes) change(profile);
  return { ...profile, name };
}

// Records the marked first request and refuses every request, so no model ever answers.
let current = null;
const decoders = { gzip: zlib.gunzipSync, br: zlib.brotliDecompressSync, deflate: zlib.inflateSync };
const service = http.createServer(async (req, res) => {
  try {
    const raw = Buffer.concat(await Array.fromAsync(req)), decode = decoders[req.headers['content-encoding']];
    const body = req.url.startsWith('/v1/messages') ? JSON.parse(decode ? decode(raw) : raw) : null;
    if (JSON.stringify(body?.messages || []).includes(MARKER)) current.requests.push(body);
  } catch (e) { current.errors.push(e.message); }
  res.writeHead(400, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ type: 'error', error: { type: 'invalid_request_error', message: 'Local size measurement is complete.' } }));
});

async function launch(profile, prompt) {
  const env = frozen.cleanEnv({ ...frozen.isolatedEnv(profile.home), CLAUDE_CODE_OAUTH_TOKEN: 'offline-probe',
    ANTHROPIC_BASE_URL: 'http://127.0.0.1:' + service.address().port, CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: '1',
    DISABLE_AUTOUPDATER: '1', DISABLE_TELEMETRY: '1', DISABLE_ERROR_REPORTING: '1', API_MAX_RETRIES: '0',
    CLAUDE_CODE_USE_POWERSHELL_TOOL: '1', CLAUDE_CODE_DISABLE_WINDOWS_SHELL_LAUNCHER: '1' });
  const args = ['-p', '--model', frozen.MODEL, '--effort', frozen.EFFORT, '--permission-mode', 'auto', '--strict-mcp-config',
    '--disallowedTools', frozen.SHELL_DENIALS.join(','), '--setting-sources', 'user', '--no-session-persistence',
    '--output-format', 'json', prompt];
  const cwd = path.join(ROOT, 'project');
  fs.mkdirSync(cwd, { recursive: true });
  current = { requests: [], errors: [] };
  const child = spawn(frozen.BIN, args, { cwd, env, windowsHide: true, timeout: 90000, stdio: ['ignore', 'pipe', 'pipe'] });
  let out = '';
  child.stdout.on('data', c => out += c);
  await new Promise((resolve, reject) => { child.on('error', reject); child.on('close', resolve); });
  return { out, ...current };
}

// Splits the first user message into its blocks so instructions, hook text and the prompt are sized apart.
function messageParts(messages) {
  const content = messages[0]?.content;
  return (Array.isArray(content) ? content : [{ type: 'text', text: String(content) }]).map(b => {
    const text = b.text || '';
    const label = /Contents of [^\n]*CLAUDE\.md/.test(text) ? 'instructions' : /SessionStart/.test(text) ? 'session start hook' :
      text.includes(MARKER) ? 'prompt' : /skills? (?:are )?available|following skills/i.test(text) ? 'skill listing' : 'other';
    return { label, bytes: Buffer.byteLength(text, 'utf8'), head: text.slice(0, 80) };
  });
}

async function measure(profile) {
  const sized = await launch(profile, MARKER), first = sized.requests[0];
  if (!first || sized.errors.length) throw new Error(profile.name + ': no first request (' + sized.errors.join('; ') + ')');
  const context = JSON.parse((await launch(profile, '/context')).out);
  const block = String(context.result || '').split('### Estimated usage by category')[1]?.split('\n### ')[0] || '';
  return { name: profile.name, bytes: { system: bytes(first.system), tools: bytes(first.tools), messages: bytes(first.messages),
    total: bytes(first.system) + bytes(first.tools) + bytes(first.messages) },
    tools: Object.fromEntries(first.tools.map(t => [t.name, bytes(t)])), messageParts: messageParts(first.messages),
    contextEstimate: Object.fromEntries(Array.from(block.matchAll(/^\| ([^|]+) \| ([.\dkm]+) \| [\d.%]+ \|$/gm), m => [m[1].trim(), m[2]])) };
}

async function main() {
  fs.rmSync(ROOT, { recursive: true, force: true });
  await new Promise((resolve, reject) => { service.once('error', reject); service.listen(0, '127.0.0.1', resolve); });
  const rows = [];
  try {
    for (const name of Object.keys(variants)) {
      rows.push(await measure(build(name)));
      console.log(JSON.stringify({ name, ...rows.at(-1).bytes }));
    }
  } finally { service.close(); }
  const total = name => rows.find(r => r.name === name).bytes.total;
  const file = path.join(__dirname, 'results.json');
  const saved = fs.existsSync(file) ? readJson(file) : {};
  saved.profiles = { at: new Date().toISOString(), cli: frozen.BIN, model: frozen.MODEL, unused: UNUSED,
    unit: 'UTF-8 bytes of the serialized system, tools and messages arrays in the first request',
    repeatDifference: total('deployed-repeat') - total('deployed'), rows };
  fs.writeFileSync(file, JSON.stringify(saved, null, 2) + '\n');
}

module.exports = { UNUSED, denyTools, leanText, messageParts, noStyle, variants };
if (require.main === module) main().catch(error => { console.error(error.stack); process.exitCode = 1; });
