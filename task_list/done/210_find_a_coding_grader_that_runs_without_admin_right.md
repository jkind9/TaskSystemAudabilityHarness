---
id: "210"
title: Find a coding grader that runs without admin rights
usage_receipt: 2262a61c286f448496e42276d119e513be9d4d7adcd1e1aa7f49cabe29176b99
status: done
session: 632b3925-1f18-4ede-a963-fe4262ae8520
item: coding-grader
files:
  - tools/discern/coding_grade.py
  - tools/discern/coding.cjs
  - tools/discern/worker.cjs
  - tools/discern/scbench-environment.yaml
  - tools/discern/README.md
  - docs/harness-investigation/build/coding-grader.md
created: 2026-12-27
---
# Find a coding grader that runs without admin rights

## Goal

Make the eight reserved coding problems gradable on this PC. Docker is missing and installing it needs the owner's password.

Adopt if: The grader gives the same counts in three runs on the practice problems, separates good from broken programs and needs no admin rights. If no safe route exists record not-adopted. gate-coding is then reported as unmeasured.

## Plan

1. Read tools/discern/coding_grade.py and the runner's environment types. 2. Clone the runner and problems at the pinned commits into WSL as the normal user. 3. Try the runner's local environment first. Keep graded code away from private files and the network. 4. Add a Haiku path to coding.cjs beside the Codex one. 5. Calibrate with the four practice problems only. A known good program must pass and a broken one must fail, three times each. Never open the eight reserved problems. Do not use root or the owner's password.

## Files

- PROJECT_PLAN.md (+15 -0, 153 lines)
- docs/harness-investigation/build/coding-grader.md (+44 -0, 44 lines)
- tools/discern/README.md (+11 -5, 151 lines)
- tools/discern/coding.cjs (+17 -14, 168 lines)
- tools/discern/coding_grade.py (+104 -12, 163 lines)
- tools/discern/scbench-environment.yaml (+6 -10, 19 lines)
- tools/discern/worker.cjs (+1 -1, 353 lines)
- tools/redesign/8-conductor/trial.cjs (+138 -0, 138 lines)

## Checked

- `node tools/discern/coding.cjs grade practice-haiku -> 4 of 4 sessions graded; calibration 36 of 36 valid, identical in three rounds`
- verdict: adopted (adopt if: The grader gives the same counts in three runs on the practice problems, separates good from broken programs and needs no admin rights. If no safe route exists record not-adopted. gate-coding is then reported as unmeasured.); result docs/harness-investigation/build/coding-grader.md sha256 7a1e091ff456; row in task_list/results.jsonl. Commit docs/harness-investigation/build/coding-grader.md with the work: an item that needs this result starts once it is committed
- cost: 510 min from begin to finish; Claude tokens priced as 8,108,757 input tokens (input ×1: 200; cache write ×1.25: 86,516, ×2: 1,026,537; cache read ×0.1: 48,487,028; output ×5: 219,727); 1 session
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): 0.26 (was 0.24)
- dead code on added lines: not checked (vulture not installed; knip not installed)
- prose patterns: 0 in 438 words
- repo structure, begin → now: code files 301 → 313; lines 45,953 → 47,070; median length 100; 90th percentile length 309 → 299; over 400 lines 24; over 800 lines 4; deepest folder level 5; lines in repeated 6-line blocks 1,214 → 1,227; internal imports 364 → 390; import cycles 1; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)
- repo repetition counts matching lines across the checkout. The duplicate check needs 6 meaningful added lines in one run.

## Left over

practice-again must show that the candidate now finishes both items of a session. Raise the coding cap from 55 to 100 million before the freeze.
