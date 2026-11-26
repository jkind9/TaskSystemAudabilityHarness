'use strict';
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const Module = require('node:module');
const childProcess = require('node:child_process');
const { spawnSync } = childProcess;

// Resolve the installed task-system junction without walking the protected drive root.
const resolveFilename = Module._resolveFilename;
Module._resolveFilename = function resolveInContainer(...args) {
  const filename = resolveFilename.apply(this, args);
  return path.isAbsolute(filename) ? fs.realpathSync.native(filename) : filename;
};

// AppContainer does not expose the global named pipes libuv uses for synchronous child I/O.
// The archived hooks need the same stdin/stdout contract, which file handles can provide.
const pipesOnly = stdio => stdio === undefined || stdio === 'pipe' ||
  Array.isArray(stdio) && stdio.every(entry => entry === undefined || entry === 'pipe' || entry === 'ignore');
childProcess.spawnSync = function spawnWithFiles(command, args, options = {}) {
  if (!Array.isArray(args)) return spawnSync(command, args);
  if (!pipesOnly(options.stdio)) return spawnSync(command, args, options);
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'dispatch-'));
  const paths = ['in', 'out', 'err'].map(name => path.join(folder, name));
  const handles = [];
  try {
    fs.writeFileSync(paths[0], options.input ?? '');
    handles.push(fs.openSync(paths[0], 'r'));
    for (const file of paths.slice(1)) handles.push(fs.openSync(file, 'w'));
    const result = spawnSync(command, args, { ...options, stdio: handles, input: undefined });
    const max = options.maxBuffer ?? 1024 * 1024;
    const output = paths.slice(1).map((file, i) => {
      if (fs.fstatSync(handles[i + 1]).size > max) {
        result.error ||= Object.assign(new Error('Child output exceeded maxBuffer'), { code: 'ENOBUFS' });
      }
      const fd = fs.openSync(file, 'r');
      const buffer = Buffer.alloc(Math.min(max, fs.fstatSync(fd).size));
      try { fs.readSync(fd, buffer, 0, buffer.length, 0); }
      finally { fs.closeSync(fd); }
      return options.encoding && options.encoding !== 'buffer' ? buffer.toString(options.encoding) : buffer;
    });
    return Object.assign(result, { output: [null, ...output], stdout: output[0], stderr: output[1] });
  } finally {
    for (const fd of handles) fs.closeSync(fd);
    for (const file of paths) if (fs.existsSync(file)) fs.unlinkSync(file);
    fs.rmdirSync(folder);
  }
};

// execSync and execFileSync call Node's internal spawnSync, which the replacement above cannot reach.
// The archived hooks run Git through both, so they take the same file-handle route.
childProcess.execFileSync = function execFileWithFiles(file, args, options) {
  if (!Array.isArray(args)) [args, options] = [[], args];
  options = options || {};
  const result = childProcess.spawnSync(file, args, options);
  if (options.stdio === undefined && result.stderr?.length) process.stderr.write(result.stderr);
  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw Object.assign(new Error('Command failed: ' + [file, ...args].join(' ') + '\n' + (result.stderr || '')),
      { status: result.status, signal: result.signal, stdout: result.stdout, stderr: result.stderr, output: result.output, pid: result.pid });
  }
  return result.stdout;
};
childProcess.execSync = function execWithFiles(command, options = {}) {
  const shell = typeof options.shell === 'string' ? options.shell : process.env.ComSpec || 'cmd.exe';
  return childProcess.execFileSync(shell, ['/d', '/s', '/c', '"' + command + '"'], { ...options, windowsVerbatimArguments: true });
};
