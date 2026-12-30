'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

/** The folder of `target`, or the closest one above it that exists. */
function existingFolder(target) {
  let dir = path.dirname(target);
  while (!fs.existsSync(dir) && path.dirname(dir) !== dir) dir = path.dirname(dir);
  return dir;
}

/**
 * The repository holding `file` and the file's path inside it, or null outside any repository.
 * Git gives both parts. It reports real folders, so a path given through a link or a Windows short
 * name cannot be compared with its answer.
 */
function repositoryFile(file) {
  const target = path.resolve(file), dir = existingFolder(target);
  try {
    const [root, prefix] = execFileSync('git', ['rev-parse', '--show-toplevel', '--show-prefix'],
      { cwd: dir, encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true }).split(/\r?\n/);
    return { root, rel: prefix + path.relative(dir, target).replace(/\\/g, '/') };
  } catch { return null; }
}

/**
 * The path of `file` inside the repository at `root`, or null when another repository or none holds it.
 * Reads the disk only. The write hook asks this for every file of a patch, once per file, and
 * starting git each time took a 30-file patch from 9 to 42 seconds.
 */
function pathInside(root, file) {
  const target = path.resolve(file), dir = existingFolder(target);
  try {
    const top = fs.realpathSync.native(root), folder = fs.realpathSync.native(dir);
    const rel = path.relative(top, path.join(folder, path.relative(dir, target))).replace(/\\/g, '/');
    if (path.isAbsolute(rel) || rel.split('/')[0] === '..') return null;
    for (let p = folder; path.relative(top, p); p = path.dirname(p)) if (fs.existsSync(path.join(p, '.git'))) return null;
    return rel;
  } catch { return null; }
}

module.exports = { repositoryFile, pathInside };
