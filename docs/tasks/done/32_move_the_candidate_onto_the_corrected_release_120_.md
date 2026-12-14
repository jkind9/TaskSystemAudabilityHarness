---
id: "32"
title: Move the candidate onto the corrected Release 120 build and repeat the comparison
status: done
session: 99136720-62fa-421b-8b25-5236405d61b1
files:
  - harness/task-system/lean.js
  - harness/task-system/tests/test_lean_flow.js
  - harness/checks/bounded.cjs
  - harness/skills/experiment-queue/SKILL.md
  - harness/task-system/tests/test_lean_checks.js
  - study/quick-finish.cjs
  - study/implemented.test.cjs
  - study/schedule.json
  - Reports/rebase-120b.md
  - Reports/rebase-120b-control.txt
  - Reports/rebase-120b-candidate.txt
created: 2026-12-14
---
# Move the candidate onto the corrected Release 120 build and repeat the comparison

## Goal

The candidate and its control differ only by the candidate's own changes, and both pass the same checks. In plain English: the control build had a stall that the candidate had already fixed, so a comparison could credit the candidate for a release repair. Put both on the corrected release and check them again.

## Plan

1. Fetch the corrected product 167ecf8 and replay the six candidate commits on it. 2. Check the result equals the fixed candidate plus the finish guard. 3. Point the study files at the two new commits. 4. Qualify both, rerun the paired examples and the Haiku replay.

## Files

- Reports/rebase-120b-candidate.txt (+688 -0, 688 lines)
- Reports/rebase-120b-control.txt (+670 -0, 670 lines)
- Reports/rebase-120b.md (+54 -0, 54 lines)
- harness/task-system/lean.js (+7 -1, 444 lines)
- harness/task-system/tests/test_lean_flow.js (+18 -0, 587 lines)
- study/implemented.test.cjs (+3 -3, 129 lines)
- study/quick-finish.cjs (+9 -3, 113 lines)

## Checked

- `node study/quick-finish.cjs --revision on both builds -> accepted 1 of 1 with the summary before --run; refused in 0.5 s as the live worker sent it`
- cost: 8 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_lean_flow.js::a summary placed after --run stops the finish and changes nothing
- new duplicate blocks: 0
- complexity share (functions over 10): 0.55 (was 0.51)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 15047 words
- repo structure, begin → now: code files 448; lines 58,565 → 58,595; median length 88; 90th percentile length 269; over 400 lines 25; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,803; internal imports 575; import cycles 3; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/tests/queue-fixture.js (by 32 files)

## Left over

No model has run on either build. study/schedule.json for card 24 still names bea0339. study/combine.test.cjs only passes at its own commit.
