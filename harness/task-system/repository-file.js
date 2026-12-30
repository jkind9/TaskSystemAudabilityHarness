'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

/**
 * The repository holding `file` and the file's path inside it, or null outside any repository.
 * Git gives both parts. It reports real folders, so a path given through a link or a Windows short
 * name cannot be compared with its answer.
 */
function repositoryFile(file) {
  const target = path.resolve(file);
  let dir = path.dirname(target);
  while (!fs.existsSync(dir) && path.dirname(dir) !== dir) dir = path.dirname(dir);
  try {
    const [root, prefix] = execFileSync('git', ['rev-parse', '--show-toplevel', '--show-prefix'],
      { cwd: dir, encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true }).split(/\r?\n/);
    return { root, rel: prefix + path.relative(dir, target).replace(/\\/g, '/') };
  } catch { return null; }
}

module.exports = { repositoryFile };
