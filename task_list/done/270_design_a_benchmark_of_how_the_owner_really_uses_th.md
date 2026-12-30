---
id: "270"
title: Design a benchmark of how the owner really uses the harness
usage_receipt: 077f554226a703191096f50a83294ed27564c21e3ec963533f2a333ee2c13c01
status: done
session: 458865af-8c39-43a9-8888-fd00ede82cb0
item: real-use
files:
  - docs/harness-investigation/build/real-use.md
  - docs/harness-investigation/build/real-use-instructions.md
created: 2026-12-30
---
# Design a benchmark of how the owner really uses the harness

## Goal

What should we compare, on which jobs, so the result says whether the harness is worth using for the owner's real work?

Adopt if: Each job traces to counted real use. The plain instructions side is a serious alternative and favours nobody. The rule can say the harness is not worth it. Every score is checked by script or by a reader who cannot see the side. A fresh critic finds no unfair advantage left.

## Plan

1. The owner asked on 30 December 2026 to benchmark the real use first and against the real alternative. 2. Four sides: Claude Code as it comes with all its own features on, the same with one page of good plain instructions, dev, and the frozen candidate. 3. Build the jobs from counted real use, not guesses. 4. The page of plain instructions must be a serious attempt and is fixed before any result. 5. Write the jobs, the scoring, the decision rule and what would make us stop using the harness. 6. Say what a small first run needs. 7. A fresh critic looks for unfairness to any side. No model runs.

## Files

- docs/harness-investigation/build/real-use-instructions.md (+81 -0, 81 lines)
- docs/harness-investigation/build/real-use.md (+226 -0, 226 lines)

## Checked

- `independent simulation by a fresh critic -> every percentage in sections 4 and 5 within about one point; its four last fixes are in`
- verdict: adopted (adopt if: Each job traces to counted real use. The plain instructions side is a serious alternative and favours nobody. The rule can say the harness is not worth it. Every score is checked by script or by a reader who cannot see the side. A fresh critic finds no unfair advantage left.); result docs/harness-investigation/build/real-use.md sha256 4c2a5ef3e3f4; row in task_list/results.jsonl. Commit docs/harness-investigation/build/real-use.md with the work: an item that needs this result starts once it is committed
- cost: 16 min from begin to finish; Claude tokens priced as 4,748,873 input tokens (input ×1: 248; cache write ×1.25: 887,437, ×2: 0; cache read ×0.1: 24,144,533; output ×5: 244,975); 1 session
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 2 in 2759 words: bold-labels "3 items", bold-labels "4 items"
- repo structure, begin → now: code files 300 → 305; lines 41,289 → 41,675; median length 96; 90th percentile length 264 → 280; over 400 lines 18; over 800 lines 1; deepest folder level 5; lines in repeated 6-line blocks 900 → 918; internal imports 450 → 461; import cycles 1; largest harness/scripts/lib/install-lifecycle.js (1,209 lines); fullest folder harness/task-system/tests (59 code files); most imported harness/task-system/tests/queue-fixture.js (by 40 files)
- repo repetition counts matching lines across the checkout. The duplicate check needs 6 meaningful added lines in one run.
- also changed, not this task's: 17 files (not judged)

## Left over

Nothing is built. The first run needs the owner's yes after team-test, handover-test and clarity-measures. The critic did not reread its last four fixes.
