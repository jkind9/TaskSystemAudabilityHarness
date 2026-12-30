---
id: "231"
title: Choose a separate benchmark for each claim
status: done
session: 01a2c6b4-bb20-7d43-b72f-a598427977eb
item: benchmark-plan
files:
  - docs/harness-investigation/build/benchmark-plan.md
created: 2026-12-30
---
# Choose a separate benchmark for each claim

## Goal

Agree on cases, fair comparisons and decision rules before seeing answers.

Adopt if: Each claim has a primary measure, rejecting example, control, budget and decision rule. The schedule names the exact conditions and hides expected answers.

## Plan

1. Follow docs/evaluation.md. Inventory existing tests with git ls-files tools/redesign tools/discern. 2. Select or build separate tasks for language, coding, dialogue, orchestration, routing, transfer and audit. 3. Freeze practice splits, unseen tasks, paired repeats, minimum gains, exclusions and cost caps. Keep rules.json unchanged.

## Files

- docs/harness-investigation/build/benchmark-plan.md (+88 -0, 88 lines)

## Checked

- `PowerShell Test-Path and schedule count -> 23 valid links and 8 schedules. git diff --check -- docs/harness-investigation/build/benchmark-plan.md -> exit 0. git diff --exit-code -- tools/redesign/gate/rules.json -> exit 0`
- verdict: adopted (adopt if: Each claim has a primary measure, rejecting example, control, budget and decision rule. The schedule names the exact conditions and hides expected answers.); result docs/harness-investigation/build/benchmark-plan.md sha256 646a2a22609d; row in task_list/results.jsonl. Commit docs/harness-investigation/build/benchmark-plan.md with the work: an item that needs this result starts once it is committed
- cost: 6 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 4 in 2663 words: same-opening "the", same-opening "the", bold-labels "9 items", bold-labels "3 items"
- repo structure, begin → now: code files 313; lines 47,070; median length 100; 90th percentile length 299; over 400 lines 24; over 800 lines 4; deepest folder level 5; lines in repeated 6-line blocks 1,227; internal imports 390; import cycles 1; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)
- also changed, not this task's: 1 file (not judged)

## Left over

Grader proof must seal fresh fixtures and verify actual host receipts. Costs and comparative results remain open.
