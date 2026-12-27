---
id: "207"
title: Test whether a wrong verdict can release dependent work
usage_receipt: dd7cfd596af0dde7330c89dbc3a47786a6f1a18b966c792a0f32398c169a511b
status: done
session: 632b3925-1f18-4ede-a963-fe4262ae8520
item: trial-gate
files:
  - tools/redesign/8-conductor/gate-check.cjs
  - docs/harness-investigation/build/trial-gate.md
  - tools/redesign/gate/gate.cjs
created: 2026-12-27
---
# Test whether a wrong verdict can release dependent work

## Goal

Find out whether a worker's wrong adopted verdict releases dependent work on private build b7b0d04, and whether a separate scripted check stops it.

Adopt if: In three identical runs B can start only after a valid saved 2. It stays held for the 9 and for the missing, stale, conflicting and interrupted cases. C can start in every case. Any miss is not adopted and names the gap.

## Plan

1. Read docs/harness-investigation/redesign/conductor-trial.md. Write tools/redesign/8-conductor/gate-check.cjs using the build's queue-fixture.js in throwaway repositories. 2. Replay the fault on main 0c3e9d1 and on b7b0d04. A worker adopts error 9 against a limit of 2 and commits. Record whether B is offered and whether a direct claim works. 3. Wire A, then VERIFY on A:result, then B on VERIFY:adopted. VERIFY finishes with --run on a script that reads A's saved file. Leave C without a wait. 4. Try a saved 2, a 9, a missing value, a stale result, a conflicting measurement and an interrupted verifier. Check the offer and a direct claim each time. Use no model.

## Files

- docs/harness-investigation/build/trial-gate.md (+50 -0, 50 lines)
- tools/redesign/8-conductor/gate-check.cjs (+149 -0, 149 lines)
- tools/redesign/gate/gate.cjs (+1 -1, 83 lines)

## Checked

- `node tools/redesign/8-conductor/gate-check.cjs -> three identical rounds, 7 of 7 planned cases right, 2 of 2 careless-verifier cases released B after a 9`
- verdict: not-adopted (adopt if: In three identical runs B can start only after a valid saved 2. It stays held for the 9 and for the missing, stale, conflicting and interrupted cases. C can start in every case. Any miss is not adopted and names the gap.); result docs/harness-investigation/build/trial-gate.md sha256 03edff36c2c6; row in task_list/results.jsonl. Commit docs/harness-investigation/build/trial-gate.md with the work: an item that needs this result starts once it is committed
- cost: 7 min from begin to finish; Claude tokens priced as 339,158 input tokens (input ×1: 16; cache write ×1.25: 0, ×2: 53,302; cache read ×0.1: 1,519,625; output ×5: 16,115); 1 session
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): 0.22 (was 0.43)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 506 words
- repo structure, begin → now: code files 292 → 293; lines 45,210 → 45,359; median length 101 → 103; 90th percentile length 313; over 400 lines 24; over 800 lines 4; deepest folder level 5; lines in repeated 6-line blocks 1,214; internal imports 360 → 361; import cycles 1; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)

## Left over

Fix it with an item that names its own check (fix-verdict). A worker editing the check script itself is untested.
