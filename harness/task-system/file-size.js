"use strict";
// Writes and finish use the same size warning. Explicit promises to shrink a file still apply.
const fs = require("fs");
const path = require("path");
const { globMatch } = require("./lean-board.js");

const LIMIT = Number(process.env.ECC_FILE_SIZE_LIMIT) > 0 ? Number(process.env.ECC_FILE_SIZE_LIMIT) : 800;
const CODE = /\.(ts|tsx|js|jsx|mjs|cjs|py|go|rs|java|kt|cpp|c|h|hpp|ps1|psm1|inl|cc|hh|cxx|hxx|cs|rb|php|swift|dart|svelte)$/i;
// folders never scanned for oversized files (generated, vendored, virtual)
const SKIP_DIRS = new Set([".git", ".venv", "venv", "node_modules", "dist", "build", "__pycache__", ".worktrees", "graphify-out", ".pytest_cache", ".mypy_cache", ".ruff_cache"]);

function isCode(p) { return CODE.test(String(p)); }
function countLines(text) {
  if (!text) return 0;
  const n = text.split("\n").length;
  return text.endsWith("\n") ? n - 1 : n;
}
function readSource(p) { try { return fs.readFileSync(p, "utf8"); } catch { return ""; } }
function linesOnDisk(p) { return countLines(readSource(p)); }

// A list-valued frontmatter key (files:/shrinks:), block or inline form, inline comments stripped.
function listKey(text, key) {
  const head = String(text).slice(0, 4000).split("\n");
  const reBlock = new RegExp("^\\s*" + key + ":\\s*$");
  const reInline = new RegExp("^\\s*" + key + ":\\s*\\[(.*)\\]\\s*$");
  const i = head.findIndex((l) => reBlock.test(l) || reInline.test(l));
  if (i === -1) return [];
  const strip = (s) => String(s).replace(/\s+#.*$/, "").trim().replace(/^["']|["']$/g, "").trim();
  const inline = head[i].match(reInline);
  if (inline) return inline[1].split(",").map(strip).filter(Boolean);
  const out = [];
  for (let j = i + 1; j < head.length; j++) {
    if (/^\s*---\s*$/.test(head[j])) break;
    const m = head[j].match(/^\s*-\s*(.+?)\s*$/);
    if (m) { const v = strip(m[1]); if (v) out.push(v); continue; }
    if (/^\s*$/.test(head[j])) continue;
    if (/^\S/.test(head[j]) || /^\s*\w[\w-]*:/.test(head[j])) break;
  }
  return out;
}

// Does this task's `shrinks:` cover the repo-relative path?
function shrinks(taskText, rel) { return listKey(taskText, "shrinks").some((g) => globMatch(g, rel)); }

// Count each project fragment once per .cpp, even with nested or circular includes.
// Only follow paths in the project inventory, never read an include path off disk.
function cppWarnings(files, changed) {
  const warnings = [];
  const key = p => process.platform === "win32" ? p.toLowerCase() : p;
  const fragments = new Map(files.filter(f => /\.inl$/i.test(f.path)).map(f => [key(f.path), f]));
  if (!fragments.size) return warnings;
  function addIncludes(file, parts) {
    for (const match of file.text.matchAll(/^[ \t]*#[ \t]*include[ \t]*["<]([^">\r\n]+\.inl)[">]/gim)) {
      const name = key(match[1].replace(/\\/g, "/"));
      const local = path.posix.join(path.posix.dirname(key(file.path)), name);
      const part = fragments.get(local) || fragments.get(path.posix.normalize(name));
      if (part) parts.add(part);
    }
  }
  for (const source of files) {
    if (!/\.cpp$/i.test(source.path)) continue;
    const parts = new Set([source]);
    let lines = 0, touched = !changed;
    for (const file of parts) {
      lines += countLines(file.text);
      if (changed?.has(file.path)) touched = true;
      addIncludes(file, parts);
    }
    if (touched && parts.size > 1 && lines > LIMIT) {
      const warning = source.path + " has " + lines + " lines including project .inl files (limit " + LIMIT + ")";
      warnings.push({ path: source.path, lines, warning });
    }
  }
  return warnings;
}

function oversizedFiles(root) {
  const out = [], cpp = [];
  const walk = (dir) => {
    let entries = [];
    try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
    for (const e of entries) {
      if (e.isDirectory() && (SKIP_DIRS.has(e.name) || e.name.endsWith(".egg-info") || e.name.startsWith("."))) continue;
      if (e.isDirectory()) {
        walk(path.join(dir, e.name));
        continue;
      }
      if (!e.isFile() || !isCode(e.name)) continue;
      const full = path.join(dir, e.name);
      const rel = path.relative(root, full).replace(/\\/g, "/");
      const text = readSource(full);
      if (/\.(cpp|inl)$/i.test(e.name)) cpp.push({ path: rel, text });
      const n = countLines(text);
      if (n > LIMIT) out.push({ path: rel, lines: n });
    }
  };
  walk(root);
  out.push(...cppWarnings(cpp));
  out.sort((a, b) => b.lines - a.lines);
  return out;
}

module.exports = { LIMIT, CODE, SKIP_DIRS, isCode, countLines, linesOnDisk, globMatch, listKey, shrinks, oversizedFiles, cppWarnings };
