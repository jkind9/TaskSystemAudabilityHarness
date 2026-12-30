---
id: "238"
title: Run the four versions on Claude Haiku 5.5
status: done
session: 01a2c6b4-bb20-7d43-b72f-a598427977eb
item: trial-claude
files:
  - docs/harness-investigation/build/trial-claude.md
created: 2026-12-30
---
# Run the four versions on Claude Haiku 5.5

## Goal

Compare neighbouring versions on Claude Code with the fixed plan.

Adopt if: Record as measured only when every scheduled session is accounted for within the cap. Missing sessions or an incomplete meter make it inconclusive.

## Plan

1. Verify every recorded hash before the first run. 2. Follow the schedule within trial-plan's cap. 3. Keep every attempt, failure and retry. Record which helpers ran and all their tokens. 4. Grade from outside. Never tune a version during the run.

## Files

- docs/harness-investigation/build/trial-claude.md (+69 -0, 69 lines)

## Checked

- `PowerShell Node replay in trial-claude.md -> exit 0. All 13 frozen hashes and 60 Haiku rows matched. Both runs folders and the pinned kit were absent.`
- verdict: inconclusive (adopt if: Record as measured only when every scheduled session is accounted for within the cap. Missing sessions or an incomplete meter make it inconclusive.); result docs/harness-investigation/build/trial-claude.md sha256 147251a628de; row in task_list/results.jsonl. Commit docs/harness-investigation/build/trial-claude.md with the work: an item that needs this result starts once it is committed
- cost: 4 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 535 words
- repo structure, begin → now: code files 321; lines 48,192; median length 100; 90th percentile length 296; over 400 lines 24; over 800 lines 4; deepest folder level 5; lines in repeated 6-line blocks 1,233; internal imports 412; import cycles 1; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)
- also changed, not this task's: 1 file (not judged)

## Left over

Rehearse isolated team billing and restart, verify provider bounds and allowance, and obtain launch approval before scheduling a fresh trial.
