'use strict';
// Lists the files a shell command writes, so the file gates also see writes made without the edit
// tools (Codex in T3 Code writes files with PowerShell). Covers redirection, tee, sed -i, cp/mv
// destinations, the PowerShell content cmdlets and [IO.File]::Write*/Append*. A path held in a
// variable cannot be known before the command runs, so such a write is not seen.

const TOKEN = /(\d?>&\d?|&>>?|\d?>>?|<<?|\|\||&&|[|;&\n])|"((?:[^"\\`]|[\\`][\s\S])*)"|'([^']*)'|([^\s"'|;&<>]+)/g;
const SEPARATORS = new Set(['|', '||', '&&', ';', '&', '\n']);
const SWITCHES = new Set(['-force', '-nonewline', '-append', '-noclobber', '-passthru', '-whatif', '-recurse', '-confirm']);
const PATH_FLAGS = new Set(['-path', '-literalpath', '-lp', '-filepath', '-pspath']);
const NOT_FILE = /^(?:\$|&|\/dev\/|nul$)/i;

function commands(text) {
  // Heredoc and here-string bodies are data, not commands.
  text = text.replace(/<<-?\s*(['"]?)(\w+)\1([^\n]*)\n[\s\S]*?\n[ \t]*\2[ \t]*(?=\n|$)/g, ' $3')
    .replace(/@(['"])\r?\n[\s\S]*?\r?\n\1@/g, "''");
  const list = [{ words: [], targets: [] }];
  let redirect = null;
  for (const [, op, double, single, bare] of text.matchAll(TOKEN)) {
    const current = list[list.length - 1];
    if (op && SEPARATORS.has(op)) { list.push({ words: [], targets: [] }); redirect = null; }
    else if (op) redirect = op.includes('&') && !op.startsWith('&') ? null : op;
    else if (redirect) { if (!redirect.startsWith('<')) current.targets.push(double ?? single ?? bare); redirect = null; }
    else current.words.push(double ?? single ?? bare);
  }
  return list;
}

function namedOrPositional(args) {
  for (let i = 0; i < args.length; i++) {
    const arg = args[i].toLowerCase();
    if (PATH_FLAGS.has(arg)) return [args[i + 1]];
    if (!arg.startsWith('-')) return [args[i]];
    if (!SWITCHES.has(arg) && !arg.includes(':')) i++;
  }
  return [];
}

function writesOf([first = '', ...args]) {
  const name = first.replace(/^.*[\\/]/, '').replace(/\.exe$/i, '').toLowerCase();
  const plain = args.filter(arg => !arg.startsWith('-'));
  const at = args.findIndex(arg => /^(?:-c|-command|\/c)$/i.test(arg));
  if (['powershell', 'pwsh', 'bash', 'sh', 'cmd'].includes(name) && at >= 0) return shellWrites(args.slice(at + 1).join(' '));
  if (name === 'tee') return plain;
  if (name === 'sed' && args.some(arg => /^(?:-i|--in-place)/.test(arg))) return plain.slice(-1);
  if (['cp', 'mv', 'copy', 'move', 'copy-item', 'move-item', 'cpi', 'mi'].includes(name)) {
    const destination = args.findIndex(arg => /^-destination$/i.test(arg));
    return destination >= 0 ? [args[destination + 1]] : plain.length > 1 ? plain.slice(-1) : [];
  }
  if (['set-content', 'add-content', 'out-file', 'sc', 'ac'].includes(name)) return namedOrPositional(args);
  if (['new-item', 'ni'].includes(name)) {
    const type = args.findIndex(arg => /^-itemtype$/i.test(arg));
    return type >= 0 && /^d/i.test(args[type + 1] || '') ? [] : namedOrPositional(args);
  }
  return [];
}

function shellWrites(command) {
  const text = Array.isArray(command) ? command.join(' ') : String(command || '');
  const files = [...text.matchAll(/\[(?:System\.)?IO\.File\]::(?:Write|Append)All\w*\(\s*["']([^"']+)["']/gi)].map(m => m[1]);
  for (const { words, targets } of commands(text)) files.push(...targets, ...writesOf(words));
  return [...new Set(files.filter(file => file && !NOT_FILE.test(file)))];
}

module.exports = { shellWrites };
