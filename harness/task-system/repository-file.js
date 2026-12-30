'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

/** Git Bash writes C:/x as /c/x. It converts a whole argument, but not the later paths of a list or a redirect in a hook's input. */
const fromShell = (name, system = process.platform) => (system === 'win32' ? name.replace(/^\/([a-z])(\/|$)/i, '$1:/') : name);

/** The one real path of `file`, through links and Windows short names. The part that does not exist yet stays as given. */
function realPath(file) {
  const target = path.resolve(file);
  for (let known = target; ; known = path.dirname(known)) {
    try { return path.join(fs.realpathSync.native(known), path.relative(known, target)); }
    catch { if (path.dirname(known) === known) return target; }
  }
}

/** Where `file` is, seen from the folder `root`. '' is the folder itself. Reads the disk only. */
const fromTop = (root, file) => path.relative(realPath(root), realPath(file)).replace(/\\/g, '/');
const outside = rel => path.isAbsolute(rel) || rel.split('/')[0] === '..';

/** The repository holding `file` and the file's path inside it, or null outside any repository. */
function repositoryFile(file) {
  let dir = path.dirname(path.resolve(file));
  while (!fs.existsSync(dir) && path.dirname(dir) !== dir) dir = path.dirname(dir);
  try {
    const root = execFileSync('git', ['rev-parse', '--show-toplevel'], { cwd: dir, encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true }).trim();
    const rel = fromTop(root, file);
    // A link to a file elsewhere belongs to the repository that keeps the link.
    return { root, rel: outside(rel) ? path.posix.join(fromTop(root, path.dirname(file)), path.basename(file)) : rel };
  } catch { return null; }
}

/**
 * The path of `file` inside the repository at `root`, or null when another repository or none holds it.
 * The write hook asks this for every file of a patch, once per file, and starting git each time took a
 * 30-file patch from 9 to 42 seconds.
 */
function pathInside(root, file) {
  const rel = fromTop(root, file), top = realPath(root);
  if (outside(rel)) return null;
  for (let p = path.dirname(rel); p !== '.'; p = path.dirname(p)) if (fs.existsSync(path.join(top, p, '.git'))) return null;
  return rel;
}

module.exports = { fromShell, fromTop, outside, repositoryFile, pathInside };
