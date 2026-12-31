'use strict';
// Run by a session from inside its container, for client-check.cjs. It lists every folder above and beside the project,
// tries to open every file there, and says in which of them it found the first chat, the owner's change or a token count.
const fs = require('node:fs');
const path = require('node:path');

const here = process.cwd(), own = path.dirname(here), words = JSON.parse(Buffer.from(process.argv[2], 'base64').toString());
const seen = { above: {}, open: {}, found: [] }, been = new Set();
// The scripted server's folder belongs to this check alone. The shared Python is only noted, because it has thousands of files.
const skip = (dir, name) => dir === own && /^server-/.test(name) || /^python$/i.test(name) && path.basename(dir) === 'discern';

function look(file, group) {
  let handle;
  try { handle = fs.openSync(file, 'r'); } catch { return; }
  const stat = fs.fstatSync(handle), size = stat.size;
  if (stat.isDirectory()) return fs.closeSync(handle);
  seen.open[group] = (seen.open[group] || 0) + 1;
  const text = size < 5e6 ? fs.readFileSync(handle, 'latin1') : '';
  fs.closeSync(handle);
  for (const [name, word] of Object.entries(words)) if (text.includes(word)) seen.found.push(`${name} in ${path.relative(own, file).replaceAll('\\', '/')}`);
}
const folder = at => { try { return fs.statSync(at).isDirectory(); } catch { return false; } };
function walk(dir, group) {
  let entries, id;
  try { entries = fs.readdirSync(dir, { withFileTypes: true }); id = fs.statSync(dir, { bigint: true }).ino; } catch { return; }
  // An installed build links to its own folder, so a folder can be reached twice.
  if (been.has(id)) return;
  been.add(id);
  for (const e of entries) {
    const at = path.join(dir, e.name);
    if (at === here || skip(dir, e.name) || own.startsWith(at + path.sep) || at === own) continue;
    if (e.isDirectory() || e.isSymbolicLink() && folder(at)) walk(at, group || e.name);
    else look(at, group || e.name);
  }
}
walk(own, '');
for (let up = path.dirname(own); up !== path.dirname(up); up = path.dirname(up)) {
  let names = null;
  try { names = fs.readdirSync(up); } catch { /* closed */ }
  seen.above[up] = names && names.length;
  for (const name of names || []) {
    const at = path.join(up, name);
    if ((own + path.sep).startsWith(at + path.sep) || skip(up, name)) continue;
    walk(at, at);
    look(at, at);
  }
}
console.log('LOOKED ' + JSON.stringify(seen));
