---
id: "228"
title: Set model selection and fallback rules
status: done
session: 01a2c6b4-bb20-7d43-b72f-a598427977eb
item: route-plan
files:
  - docs/harness-investigation/build/route-plan.md
created: 2026-12-30
---
# Set model selection and fallback rules

## Goal

Make selection depend on capability, cost, permission and remaining allowance.

Adopt if: Each case has an allowed choice or a precise hold, evidence of the actual model, and a way to detect missing usage or duplicate work.

## Plan

1. Inspect task.js queue --help and the existing helper launcher. 2. Design cases for both leads, solo, required pairing, unavailable tools, exhausted quota and an interrupted worker. 3. Replay routing with fake provider receipts and check that a written brief alone never counts as a run.

## Files

- docs/harness-investigation/build/route-plan.md (+161 -0, 161 lines)

## Checked

- `python - using route-plan.md replay -> exit 0. Claude Code and Codex cases passed. Independent review stopped a running job over cap.`
- verdict: adopted (adopt if: Each case has an allowed choice or a precise hold, evidence of the actual model, and a way to detect missing usage or duplicate work.); result docs/harness-investigation/build/route-plan.md sha256 b065481dcd39; row in task_list/results.jsonl. Commit docs/harness-investigation/build/route-plan.md with the work: an item that needs this result starts once it is committed
- cost: 6 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 1047 words
- repo structure, begin → now: code files 313; lines 47,070; median length 100; 90th percentile length 299; over 400 lines 24; over 800 lines 4; deepest folder level 5; lines in repeated 6-line blocks 1,227; internal imports 390; import cycles 1; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)
- also changed, not this task's: 1 file (not judged)

## Left over

Actual cross-provider access and charges need a separate trial. Project worker usage is unknown.
