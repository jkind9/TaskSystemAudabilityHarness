#!/usr/bin/env node

// The plan checker still requires sources for experiment settings.

const { spawnSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const LINT = path.join(__dirname, '..', '..', 'task-plan-lint.js');

let failures = 0;
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'plan-settings-'));
function lintTask(name, frontExtra, body) {
  const p = path.join(tmp, name + '.md');
  fs.writeFileSync(p, [
    '---',
    'id: "T1"',
    'title: probe',
    'status: in_progress',
    'priority: MED',
    'type: infra',
    frontExtra,
    'docs: []',
    '---',
    '',
    '# Task T1 — probe',
    '',
    body,
  ].join('\n'));
  return spawnSync('node', [LINT, p], { encoding: 'utf8' });
}
function checkLint(name, r, wantExit, wantOutMatch, wantOutAbsent) {
  let ok = r.status === wantExit;
  if (ok && wantOutMatch) ok = wantOutMatch.test(r.stdout);
  if (ok && wantOutAbsent) ok = !wantOutAbsent.test(r.stdout);
  console.log((ok ? 'ok   ' : 'FAIL ') + name + ' (exit=' + r.status + ')');
  if (!ok) failures++;
}

const EXP_FILES = 'files:\n  - experiments/score_new.py';
const HOW = '## How\n\n| Claim | Existing owner | Callers/consumers | Evidence |\n|---|---|---|---|\n| nothing comparable exists | - | - | searched experiments/ |\n';

checkLint('lint: experiment task without Hyperparameters section -> E6 error',
  lintTask('t_e6', EXP_FILES, HOW), 1, /E6/);

checkLint('lint: unstamped hyperparameter row -> E7 error',
  lintTask('t_e7', EXP_FILES, HOW +
    '\n## Hyperparameters\n\n| name | value | source |\n|---|---|---|\n| stride | 4 | looked reasonable |\n'),
  1, /E7/);

checkLint('lint: stamped rows pass clean',
  lintTask('t_ok', EXP_FILES, HOW +
    '\n## Hyperparameters\n\n| name | value | source |\n|---|---|---|\n| stride | 4 | inherited experiments/phys_ad_eval.py:493 |\n| cap | 1000 | deviates from receipt_v1.json because randomized draw, confirmed 2026-08-30 |\n'),
  0, null, /E[67]/);

checkLint('lint: deviates row without confirmed -> E7 error',
  lintTask('t_dev', EXP_FILES, HOW +
    '\n## Hyperparameters\n\n| name | value | source |\n|---|---|---|\n| cap | 1000 | deviates from receipt_v1.json |\n'),
  1, /E7/);

checkLint('lint: escape line passes',
  lintTask('t_esc', EXP_FILES, HOW + '\nhyperparameters n/a: doc-only sweep, no script runs\n'),
  0, null, /E[67]/);

checkLint('lint: section with only placeholder row -> E6 error',
  lintTask('t_ph', EXP_FILES, HOW +
    '\n## Hyperparameters\n\n| name | value | source |\n|---|---|---|\n| _every tunable value_ | _value_ | _where it came from_ |\n'),
  1, /E6/);

checkLint('lint: non-experiment task needs no section',
  lintTask('t_nonexp', 'files:\n  - src/util.py', HOW), 0, null, /E[67]/);

// ---------------------------------------------------------------------------

fs.rmSync(tmp, { recursive: true, force: true });
console.log(failures === 0 ? 'ALL OK' : failures + ' FAILURES');
process.exit(failures === 0 ? 0 : 1);
