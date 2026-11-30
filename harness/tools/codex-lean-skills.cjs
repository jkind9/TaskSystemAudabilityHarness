'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { createInterface } = require('node:readline');

// Codex also discovers user skills from the operating-system account on Windows, even with a dedicated HOME.
function sharedFyld(file) {
  for (let dir = path.dirname(file); path.dirname(dir) !== dir; dir = path.dirname(dir)) {
    if (path.basename(dir) === 'skills' && fs.existsSync(path.join(dir, '../core/policy.json')) &&
        fs.existsSync(path.join(dir, '../tools/dispatch.cjs')) && fs.existsSync(path.join(dir, '../task-system/task.js'))) return true;
  }
  return false;
}

function exclusions(config, inventory, selected) {
  const hidden = new Set(inventory.filter(s => s.scope === 'user').map(s => fs.realpathSync(s.path))
    .filter(f => !selected.has(f) && sharedFyld(f)));
  const keep = config.filter(s => !hidden.has(s.path));
  return { hidden: hidden.size, value: [...keep, ...[...hidden].sort().map(file => ({ path: file, enabled: false }))] };
}

async function configure(home, skills) {
  const configHome = path.join(home, '.codex');
  const selected = new Set(skills.map(n => fs.realpathSync(path.join(home, '.agents', 'skills', n, 'SKILL.md'))));
  const child = spawn('codex', ['app-server', '--listen', 'stdio://'], { cwd: home, windowsHide: true,
    env: { ...process.env, CODEX_HOME: configHome, HOME: home, USERPROFILE: home }, stdio: ['pipe', 'pipe', 'ignore'] });
  const response = createInterface({ input: child.stdout })[Symbol.asyncIterator]();
  const stopped = new Promise((resolve, reject) => { child.once('error', reject); child.once('close', resolve); });
  let id = 0;
  const write = value => child.stdin.write(JSON.stringify(value) + '\n');
  child.stdin.on('error', () => {}); // Spawn and termination errors are reported through stopped.
  async function call(method, params) {
    write({ id: ++id, method, params });
    while (true) {
      const line = await response.next();
      if (line.done) { await stopped; throw new Error('Codex closed before ' + method); }
      const msg = JSON.parse(line.value);
      if (msg.id !== id || msg.method) continue;
      if (msg.error) throw new Error(method + ': ' + msg.error.message);
      return msg.result;
    }
  }
  const timer = setTimeout(() => child.kill(), 30000);
  try {
    // Attach to process failure as soon as it can occur, including when Codex is absent from PATH.
    return await Promise.race([stopped.then(() => { throw new Error('Codex closed during profile setup'); }), (async () => {
      await call('initialize', { clientInfo: { name: 'fyld_installer', version: '1' }, capabilities: { experimentalApi: true } });
      write({ method: 'initialized' });
      const result = await call('skills/list', { cwds: [home], forceReload: true });
      const current = (await call('config/read', {})).config?.skills?.config || [];
      const next = exclusions(current, result.data[0].skills, selected);
      if (JSON.stringify(current) !== JSON.stringify(next.value)) {
        await call('config/value/write', { keyPath: 'skills.config', value: next.value, mergeStrategy: 'replace', filePath: path.join(configHome, 'config.toml') });
      }
      return next.hidden;
    })()]);
  } finally {
    child.stdin.end();
    try { await stopped; } finally { clearTimeout(timer); }
  }
}

module.exports = { configure, exclusions };
