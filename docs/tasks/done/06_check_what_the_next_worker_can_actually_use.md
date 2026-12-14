---
id: "06"
title: Check what the next worker can actually use
status: done
session: 01a273d4-21e6-7312-8801-9d140959a32e
item: r07-handoff
files:
  - harness/task-system/queue.js
  - harness/task-system/verified-check.js
  - harness/checks/gitread.cjs
  - harness/task-system/tests/test_queue_integrity.js
  - harness/task-system/tests/test_queue_gate_recovery.js
  - harness/task-system/tests/test_verified_check.js
  - harness/task-system/tests/test_delivery.js
created: 2026-12-14
---
# Check what the next worker can actually use

## Goal

Verify that finished work, its explanation and the correct next step travel together.

Adopt if: A fresh reader can reconstruct delivery. No private file, overwritten peer edit, early release or duplicate result. No automatic publisher.

## Plan

1. Test first commit, intervening edits, staged deletion, ignored input, stale result and lost acknowledgement in temporary repositories. 2. Fix demonstrated delivery errors only. Keep explicit commit authority. 3. From harness run node --test task-system/tests/test_queue_integrity.js task-system/tests/test_queue_gate_recovery.js task-system/tests/test_verified_check.js plus the new controls.

## Files

- harness/checks/gitread.cjs (+2 -0, 218 lines)
- harness/task-system/queue.js (+10 -4, 792 lines)
- harness/task-system/tests/test_delivery.js (+70 -0, 70 lines)
- harness/task-system/tests/test_queue_gate_recovery.js (+2 -0, 67 lines)
- harness/task-system/tests/test_queue_integrity.js (+3 -1, 322 lines)
- harness/task-system/tests/test_verified_check.js (+3 -3, 212 lines)
- harness/task-system/verified-check.js (+16 -14, 177 lines)

## Checked

- `node --test --test-concurrency=4 --test-reporter=spec harness/task-system/tests/test_queue_integrity.js harness/task-system/tests/test_queue_gate_recovery.js harness/task-system/tests/test_verified_check.js harness/task-system/tests/test_delivery.js -> exit 0`
- verdict: adopted (adopt if: A fresh reader can reconstruct delivery. No private file, overwritten peer edit, early release or duplicate result. No automatic publisher.); result docs/tasks/checks/06.json sha256 32d890e6a9b8; row in docs/tasks/results.jsonl. Commit docs/tasks/checks/06.json with the work: an item that needs this result starts once it is committed
- cost: 2 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_delivery.js::the first commit carries the work, explanation and one result to a new checkout, harness/task-system/tests/test_delivery.js::finish preserves a staged deletion, a peer edit and an existing receipt, harness/task-system/tests/test_delivery.js::an explicitly ignored input cannot leak into the evidence
- new duplicate blocks: 0
- complexity share (functions over 10): 0.5 (was 0.5)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 169 words
- repo structure, begin → now: code files 402 → 403; lines 56,128 → 56,212; median length 92; 90th percentile length 282; over 400 lines 25; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,757; internal imports 522; import cycles 3; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/lean-board.js (by 24 files)

## Left over

Commits stay manual. An existing receipt without its published row needs inspection. A later change to a checked input needs new evidence.
