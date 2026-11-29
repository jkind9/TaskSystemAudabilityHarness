---
id: "79"
title: GPT-6 review of four systems and the cost of queued coding
status: done
session: 01a22794-d70b-7aa1-aa1e-cde56bd0b831
files:
  - follow-up/study-009/GPT-6-diagnostic.md
  - follow-up/study-009/GPT-6-parallel-review-prompt.md
  - follow-up/study-009/GPT-6-queue-actions.cjs
  - follow-up/study-009/GPT-6-queue-actions.test.cjs
  - follow-up/study-009/GPT-6-queue-actions.json
  - follow-up/study-009/GPT-6-iteration-panel.md
  - follow-up/study-009/GPT-6-close-once.test.cjs
created: 2026-11-29
---
# GPT-6 review of four systems and the cost of queued coding

## Goal

Identify the first change to test while preserving deployed queue controls, using the recorded actions and independent grades.

## Plan

1. Reconcile the queued traces and review the contract evidence. 2. Compare four systems and select a small repeatable panel. 3. Check the report and publish the parallel prompt in this worktree.

## Files

- experiments/exploration-and-model-routing/PROPOSAL.md (+212 -0, 212 lines)
- follow-up/study-009/Claude-Fable-5.2-review.md (+325 -0, 325 lines)
- follow-up/study-009/GPT-6-close-once.test.cjs (+86 -0, 86 lines)
- follow-up/study-009/GPT-6-diagnostic.md (+110 -0, 110 lines)
- follow-up/study-009/GPT-6-iteration-panel.md (+37 -0, 37 lines)
- follow-up/study-009/GPT-6-parallel-review-prompt.md (+17 -0, 17 lines)
- follow-up/study-009/GPT-6-queue-actions.cjs (+233 -0, 233 lines)
- follow-up/study-009/GPT-6-queue-actions.json (+3234 -0, 3234 lines)
- follow-up/study-009/GPT-6-queue-actions.test.cjs (+43 -0, 43 lines)

## Checked

- `node --test follow-up/study-009/GPT-6-queue-actions.test.cjs follow-up/study-009/GPT-6-close-once.test.cjs follow-up/study-008/study.test.cjs follow-up/study-009/four-test.cjs follow-up/study-009/comparison.test.cjs harness/task-system/tests/test_queue_gate_recovery.js harness/task-system/tests/test_board_context.js harness/task-system/tests/test_result_capture.js -> 81 passed. node follow-up/study-009/GPT-6-queue-actions.cjs -> all four archived bills reproduced from 141 responses. Markdown link check -> 77 local links resolved.`
- cost: 21 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: follow-up/study-009/GPT-6-queue-actions.test.cjs::GPT-6 action accounting deduplicates stream fragments and joins alias-based record calls to tests, follow-up/study-009/GPT-6-queue-actions.test.cjs::GPT-6 reviewed deployed finish cites a test without running it, follow-up/study-009/GPT-6-queue-actions.test.cjs::GPT-6 role accounting keeps the part of the native bill absent from stream fragments visible
- new duplicate blocks: 0
- complexity share (functions over 10): 0.55 (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 11 in 8390 words: same-opening "the", same-opening "the", same-opening "the", same-opening "the", same-opening "the"
- repo structure, last commit → now: code files 429 → 432; lines 58,402 → 58,764; median length 92; 90th percentile length 275 → 271; over 400 lines 25; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,727; internal imports 499 → 506; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

The frozen candidate has no live owner-steered numerical baseline. The proposed matched closing trials, a concurrent-edit check and the blind bug-hunting pair remain unrun.
