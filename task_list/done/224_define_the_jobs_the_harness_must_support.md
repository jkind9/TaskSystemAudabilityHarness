---
id: "224"
title: Define the jobs the harness must support
status: done
session: 01a2c6b4-bb20-7d43-b72f-a598427977eb
item: use-cases
files:
  - docs/harness-investigation/build/use-cases.md
created: 2026-12-30
---
# Define the jobs the harness must support

## Goal

Turn the two project reviews into small public cases and name what each case can prove.

Adopt if: Each A, B and C claim has a reproducible success and failure case, a named decision maker and a clear limit.

## Plan

1. Read docs/workflow.md and docs/evaluation.md. 2. Map each user outcome to a normal case, a fault, protected work and a check. Include a one-file edit, revised request, handover, parallel jobs and a missing screenshot. 3. Compare the map with the recorded project failures and check git diff --check. Keep private material local.

## Files

- docs/harness-investigation/build/use-cases.md (+69 -0, 69 lines)

## Checked

- `git diff --check -- docs/harness-investigation/build/use-cases.md -> passed after git add -N. PowerShell Test-Path resolved all 11 link targets. Manual review matched both project summaries to the cases.`
- verdict: adopted (adopt if: Each A, B and C claim has a reproducible success and failure case, a named decision maker and a clear limit.); result docs/harness-investigation/build/use-cases.md sha256 d9fbd4a01d94; row in task_list/results.jsonl. Commit docs/harness-investigation/build/use-cases.md with the work: an item that needs this result starts once it is committed
- cost: 3 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 757 words
- repo structure, begin → now: code files 313; lines 47,070; median length 100; 90th percentile length 299; over 400 lines 24; over 800 lines 4; deepest folder level 5; lines in repeated 6-line blocks 1,227; internal imports 390; import cycles 1; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)

## Left over

Freeze unseen examples and prove the graders before measuring models.
