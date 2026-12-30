---
id: "239"
title: Decide which trial additions to keep
status: done
session: 01a2c6b4-bb20-7d43-b72f-a598427977eb
item: trial-decision
files:
  - docs/harness-investigation/build/trial-decision.md
created: 2026-12-30
---
# Decide which trial additions to keep

## Goal

Keep only the additions that earned a place, and say why for each.

Adopt if: An addition is kept only if it meets the approved gain with no more regressions or owner interventions. An unclear or missing result keeps the simpler version.

## Plan

1. Check each available verdict and the saved evidence. Mark the optional Codex run untested if it is on hold. Report the two clients separately. 2. Reject any version that accepted a seeded failure, broke a hold, overwrote another worker's files or lost a claim. 3. Compare neighbouring versions with the approved gain. 4. Record keep or drop for each addition. Pass the supported choices to workflow-build.

## Files

- docs/harness-investigation/build/trial-decision.md (+28 -0, 28 lines)

## Checked

- `PowerShell here-string piped to node -> saved verdicts matched committed blobs and hashes, both trial roots lacked runs and versions resolved to the plan. The lead reviewed the decision.`
- verdict: adopted (adopt if: An addition is kept only if it meets the approved gain with no more regressions or owner interventions. An unclear or missing result keeps the simpler version.); result docs/harness-investigation/build/trial-decision.md sha256 8f31bec470af; row in task_list/results.jsonl. Commit docs/harness-investigation/build/trial-decision.md with the work: an item that needs this result starts once it is committed
- cost: 2 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 516 words
- repo structure, begin → now: code files 321; lines 48,192 → 48,228; median length 100; 90th percentile length 296 → 298; over 400 lines 24; over 800 lines 4; deepest folder level 5; lines in repeated 6-line blocks 1,233; internal imports 412; import cycles 1; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)
- also changed, not this task's: 2 files (not judged)

## Left over

Hold launches until a contained rehearsal proves team billing across restart and provider limits and allowance are confirmed. Optional Luna needs separate sign-in.
