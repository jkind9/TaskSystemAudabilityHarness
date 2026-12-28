---
id: "20"
title: Clean test baseline, fixed clock and scenario runner with golden masters
status: done
session: 2de9b7c8-83ae-4779-8174-edc0b2f7f55e
files:
  - harness/task-system/tests/test_harness_invariants.js
  - harness/task-system/tests/test_install_version.js
  - harness/task-system/clock.js
  - harness/task-system/lean.js
  - harness/task-system/usage.js
  - harness/tools/dispatch.cjs
  - harness/task-system/tests/test_scenarios.js
  - harness/task-system/tests/scenarios/**
  - FINDINGS.md
created: 2026-11-15
---
# Clean test baseline, fixed clock and scenario runner with golden masters

## Goal

The harness suite passes from a plain checkout, and 7 scenarios pin today's behaviour as golden masters before R1.1

## Plan

1. Invariant test runs this folder's scripts with ECC_TASK_FLOW cleared; install-version tests skip without a git repository with tags. 2. now() reads HARNESS_NOW; journal, created date, usage window end and hook log use it; HARNESS_STATE moves dispatch state for tests. 3. Scenario runner: steps on a throwaway repo, fixed clock and home, output after each step, --update rewrites. 4. S1-S7 golden masters of today's harness. 5. Full suite passes here.

## Files

- FINDINGS.md (+1 -0, 763 lines)
- harness-history.bundle (+0 -0, 0 lines)

## Checked

- `node --test task-system/tests/*.js scripts/hooks/tests/*.js in harness/ -> 227 tests, 225 pass, 0 fail, 2 skipped (was 220, 217 pass, 3 fail); node tools/deploy-harness.cjs --check -> 227 of 227 pass in a clone; test_scenarios.js from 2 other folders -> 7 of 7 pass`
- cost: 8 min from begin to finish; Claude tokens 4,736,984 (fresh input 47,824, cache read 4,659,626, output 29,534; 1 session)
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 390 words

## Left over

Nothing for this task. Next: R1.1 remind once per task per session (S6 names the expected change).
