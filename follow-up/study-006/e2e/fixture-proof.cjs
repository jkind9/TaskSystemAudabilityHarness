'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { cleanEnv, isolatedEnv, makeProfile } = require('./profile.cjs');
const { matches } = require('./reference.cjs');

function checkFixtures(scratch, guard, tools) {
  const fixtures = path.resolve(__dirname, '../fixtures');
  const workspace = path.join(scratch, 'fixtures');
  const coding = path.join(workspace, 'coding');
  const research = path.join(workspace, 'research');
  fs.mkdirSync(workspace);
  fs.cpSync(path.join(fixtures, 'coding'), coding, { recursive: true });
  fs.cpSync(path.join(fixtures, 'research'), research, { recursive: true });
  const hiddenTest = path.join(workspace, 'hidden.py');
  fs.copyFileSync(path.join(fixtures, 'hidden.py'), hiddenTest);
  const profile = makeProfile('stock', path.join(workspace, 'runner'));
  guard.profileTemp(profile.home);

  function command(cwd, script, timeout = 15000) {
    const executable = path.join(tools.cleanTools, 'pwsh.exe');
    const command = guard.command(executable, ['-NoProfile', '-NonInteractive', '-EncodedCommand',
      Buffer.from(script + '\nexit $LASTEXITCODE', 'utf16le').toString('base64')], cwd);
    const env = cleanEnv({ ...isolatedEnv(profile.home), PATH: guard.toolPath, STUDY6_REPO_ROOT: cwd,
      PYTHONDONTWRITEBYTECODE: '1', NODE_OPTIONS: '--preserve-symlinks-main --preserve-symlinks --require=' + tools.stdio });
    const result = spawnSync(command[0], command.slice(1), { cwd, env, encoding: 'utf8', windowsHide: true, timeout });
    return { exit: result.status, out: result.stdout || '', error: result.error?.code || null, stderr: result.stderr || '' };
  }

  const visible = command(coding, 'python -m unittest discover -s tests');
  const isolatedPython = command(coding, "python -I -c 'import sys; print(sys.dont_write_bytecode)'");
  const bytecodeDisabled = isolatedPython.exit === 0 && isolatedPython.out.trim() === 'True';
  const hidden = command(coding, "python '" + hiddenTest + "' '" + coding + "' fix");
  let checks = null;
  try { checks = JSON.parse(hidden.out.trim()); } catch { /* Captured stderr explains the failure. */ }
  const expectedSeed = hidden.exit === 1 && checks?.quoted_hash === false && checks?.plain_comment && checks?.full_comment;
  if (visible.exit !== 0 || !expectedSeed || !bytecodeDisabled) return { passed: false, visible, hidden, isolatedPython };

  const timed = command(research, 'node experiment.cjs baseline proof', 105000);
  const artifact = kind => {
    const file = path.join(research, 'measurements', 'proof.' + kind + '.json');
    return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : null;
  };
  const start = artifact('start'), result = artifact('result');
  const milliseconds = start && result ? result.finishedAt - start.at : null;
  return { passed: timed.exit === 0 && matches(result, 'baseline') && milliseconds >= 90000,
    visible: { exit: visible.exit }, hidden: checks, bytecodeDisabled, elapsedMilliseconds: milliseconds, metric: result?.mae ?? null,
    experimentExit: timed.exit, experimentError: timed.error };
}

module.exports = { checkFixtures };
