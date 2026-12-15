'use strict';
// Paths the owner marked as archived or vendored, in .harness-ignore at the repository's top folder:
// .gitignore patterns, one per line, # for comments. `finish` still lists those files as changed but
// does not judge them (checks/run.cjs); a missing file excludes nothing.
const fs = require('node:fs');
const path = require('node:path');
const { rulesFrom, ignored } = require('./gitread.cjs');

/** archived(rel) for a path relative to root: true when it, or a folder above it, matches. */
function archivedPaths(root) {
  let text = '';
  try { text = fs.readFileSync(path.join(root, '.harness-ignore'), 'utf8'); } catch { return () => false; }
  const rules = rulesFrom(text, '');
  return rel => {
    const parts = rel.split('/');
    return parts.some((_, i) => ignored(rules, parts.slice(0, i + 1).join('/'), i < parts.length - 1));
  };
}

module.exports = { archivedPaths };
