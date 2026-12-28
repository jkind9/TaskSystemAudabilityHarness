---
id: "21"
title: R1.1 Remind once per task per session at the stop gate
status: done
session: 2de9b7c8-83ae-4779-8174-edc0b2f7f55e
files:
  - harness/tools/dispatch.cjs
  - harness/task-system/tests/test_stop_once.js
  - harness/task-system/tests/scenarios/golden/S6_stop_reminder.txt
  - FINDINGS.md
created: 2026-11-15
---
# R1.1 Remind once per task per session at the stop gate

## Goal

The stop gate refuses a given task at most once per session; a second task and another session each get their own one reminder

## Plan

1. test_stop_once.js expects refuse, allow, allow, allow, plus a second task, another session and Codex JSON; see it fail. 2. dispatch.cjs keys the stop counter by provider, session, folder and the refusal's first line, and no longer resets it. 3. Rerun S6 only (the one scenario named to change) and review its diff. 4. Full suite; deploy check; deploy.

## Files

- FINDINGS.md (+1 -0, 764 lines)
- harness/task-system/tests/scenarios/golden/S6_stop_reminder.txt (+10 -10, 243 lines)
- harness/task-system/tests/test_stop_once.js (+26 -3, 85 lines)
- harness/tools/dispatch.cjs (+21 -13, 291 lines)

## Checked

- `node --test task-system/tests/test_stop_once.js -> 5 pass (2 failed before the change); test_scenarios.js -> only S6 differed, diff reviewed: T1 refuse/allow/allow, T2 refuse/allow, Codex 1 JSON refusal; full suite -> 229 tests, 227 pass, 0 fail, 2 skipped`
- cost: 3 min from begin to finish; Claude tokens 1,209,639 (fresh input 10,350, cache read 1,193,393, output 5,896; 1 session)
- new duplicate blocks: 0
- complexity share (functions over 10): 0.79 (was 0.81)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 526 words

## Left over

Deploy follows this finish. Next: R1.2 judge only the task's own files (S2, S3 and S4 expected to change).
