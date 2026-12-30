'use strict';
// Runs each line below with the Windows commands and with the ones from Items.cs, in equal folders outside a container.
// Output, error text, exit code and the files left behind must all match.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { modules, variables } = require('../container.cjs');
const { CASES, fill } = require('./items-cases.cjs');

/** One line in one fresh folder. The two folders have names of equal length, so long messages wrap at the same places. */
function run(folder, line, ours) {
  fs.mkdirSync(folder, { recursive: true });
  fill(folder);
  const env = { ...process.env };
  for (const key of Object.keys(env)) if (/^psmodulepath$/i.test(key)) delete env[key];
  if (ours) env.PSModulePath = variables({ tools: { modules: ours, stdio: '' } }, {}, folder).PSModulePath;
  // Windows shortens a long path in the middle, which leaves the folder's own name behind.
  const plain = text => text.replaceAll(folder, 'HERE').replace(/\\[ab](\d\d)\b/g, '\\$1');
  return new Promise(resolve => {
    const p = spawn(path.join(process.env.SystemRoot, 'System32/WindowsPowerShell/v1.0/powershell.exe'), ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-Command', line], { cwd: folder, env, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
    const said = ['', ''];
    p.stdout.on('data', d => { said[0] += d; });
    p.stderr.on('data', d => { said[1] += d; });
    p.on('close', code => resolve({ code, out: plain(said[0]), err: plain(said[1]),
      left: fs.readdirSync(folder, { recursive: true }).sort().map(f => f + (fs.statSync(path.join(folder, f)).isFile() ? '=' + fs.readFileSync(path.join(folder, f), 'utf8') : '')) }));
  });
}

test('each command does what the Windows one does', { skip: process.platform !== 'win32' }, async t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'items-')), ours = path.join(root, 'modules');
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  modules(ours);
  const waiting = Object.entries(CASES).map(([name, line], i) => ({ name, line, i: String(i).padStart(2, '0') })), wrong = [];
  const lane = async () => {
    for (let c = waiting.shift(); c; c = waiting.shift()) {
      const [real, mine] = await Promise.all([run(path.join(root, 'a' + c.i), c.line), run(path.join(root, 'b' + c.i), c.line, ours)]);
      try { assert.deepEqual(mine, real); } catch (e) { wrong.push(c.name + ': ' + e.message); }
    }
  };
  await Promise.all([lane(), lane(), lane()]);
  assert.deepEqual(wrong, [], wrong.join('\n\n'));
  // The one known difference. Windows fails here with an error, and leaves the file.
  const line = "Set-Location -LiteralPath 'p[1]'; Remove-Item -LiteralPath x.txt", kept = r => r.left.includes('p[1]\\x.txt=p[1]/x.txt');
  const real = await run(path.join(root, 'a'), line), mine = await run(path.join(root, 'b'), line, ours);
  assert.deepEqual([kept(real), real.code, kept(mine), mine.code], [true, 1, false, 0]);
});
