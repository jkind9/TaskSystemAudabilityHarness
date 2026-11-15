---
id: "24"
title: R1.4 Two sentences on when to close a task
status: done
session: 2de9b7c8-83ae-4779-8174-edc0b2f7f55e
files:
  - harness/core/AGENTS.md
  - harness/task-system/tests/test_instruction_load.js
  - FINDINGS.md
created: 2026-11-15
---
# R1.4 Two sentences on when to close a task

## Goal

The instructions say to finish with the wait in --left when the rest waits on someone else, and to ask once before closing the record when told to stop editing

## Plan

1. test_instruction_load.js: the rendered text holds both rules and stays under 5,500 bytes; see it fail. 2. Replace the 'either finish or leave it open' sentence; add the record-is-not-a-project-file sentence. 3. Scenarios unchanged (the hash is replaced). 4. Suite, finish, commit, deploy.

## Files

- FINDINGS.md (+1 -0, 767 lines)
- harness/core/AGENTS.md (+2 -2, 53 lines)
- harness/task-system/tests/test_instruction_load.js (+11 -0, 62 lines)

## Checked

- `node --test task-system/tests/test_instruction_load.js -> 6 pass (new test failed before the text change); rendered Claude text 4,977 -> 5,217 bytes; full suite -> 239 tests, 237 pass, 0 fail, 2 skipped`
- cost: 1 min from begin to finish; Claude tokens 1,049,672 (fresh input 6,327, cache read 1,039,196, output 4,149; 1 session)
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 384 words

## Left over

Probes P1 (waiting) and P2 (told to stop) check whether sessions follow the new rules. Next: R1.5 commit reminder (S7 named).
