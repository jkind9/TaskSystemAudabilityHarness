---
id: "25"
title: Make the handover explain outcomes and limits
status: done
session: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
item: i02-english
files:
  - harness/task-system/plain-english.js
  - harness/task-system/lean.js
  - harness/task-system/tests/test_candidate_english.js
  - harness/task-system/tests/test_plain_english.js
  - harness/task-system/verified-check.js
  - harness/task-system/tests/queue-fixture.js
  - harness/task-system/check-output.js
created: 2026-12-14
---
# Make the handover explain outcomes and limits

## In plain English

A later success can hide an earlier failure. Carry the failed check and a safe next step into the saved explanation and the answer the worker sees.

Both new handover examples failed before the change. Now the worker, task and queue card keep the failed check or earlier attempt. The later pass no longer stands alone. The tests check the facts and the section. Independent readers still need to judge clarity and reading time.

## Goal

Use observed checks in the plain explanation for both modes without inventing an outcome.

Adopt if: Both modes retain the material failure, reason, limitation and next step. A successful check alone never certifies delivery.

## Plan

1. Compare before and after on mixed outcomes, omitted summaries and retries. Preserve the original purpose, owner wording, evidence and a single section.
2. Run `node --test harness/task-system/tests/test_candidate_english.js harness/task-system/tests/test_plain_english.js` and related checks. Compare against the unchanged baseline.
3. Save the evidence and commit locally.

## Files

- harness/task-system/lean.js (+6 -0, 424 lines)
- harness/task-system/plain-english.js (+27 -1, 63 lines)
- harness/task-system/tests/test_candidate_english.js (+52 -0, 52 lines)

## Checked

- `node --test --test-concurrency=3 --test-reporter=spec harness/task-system/tests/test_candidate_english.js harness/task-system/tests/test_plain_english.js -> exit 0`
- verdict: adopted (adopt if: Both modes retain the material failure, reason, limitation and next step. A successful check alone never certifies delivery.); result docs/tasks/checks/25.json sha256 ba5b350ad51b; row in docs/tasks/results.jsonl. Commit docs/tasks/checks/25.json with the work: an item that needs this result starts once it is committed
- cost: 1 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_candidate_english.js::without a summary a recovery keeps the failed and passing outcomes, harness/task-system/tests/test_candidate_english.js::a later passing proof explains the limit and points to the earlier failed attempt, harness/task-system/tests/test_candidate_english.js::an optimistic queue summary cannot erase the failed check from a handover
- new duplicate blocks: 0
- complexity share (functions over 10): 0.54 (was 0.46)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 165 words
- repo structure, begin → now: code files 441 → 442; lines 57,870 → 57,954; median length 88; 90th percentile length 269; over 400 lines 25; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,791; internal imports 560 → 563; import cycles 3; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/tests/queue-fixture.js (by 30 files)

## Left over

The tests check the facts and the section. Independent readers still need to judge clarity and reading time.
