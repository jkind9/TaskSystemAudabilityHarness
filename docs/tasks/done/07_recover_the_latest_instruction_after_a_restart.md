---
id: "07"
title: Recover the latest instruction after a restart
status: done
session: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
item: p08-restore
files:
  - study/recovery.test.cjs
  - study/reuse.cjs
  - harness/task-system/board-context.js
  - harness/task-system/tests/test_board_context.js
  - harness/task-system/tests/test_queue_hold.js
created: 2026-12-14
---
# Recover the latest instruction after a restart

## In plain English

A worker who resumes may act on an old request. Restore the latest correction, limits and unfinished work before allowing an action. Test a second interruption too.

Six interrupted reads restored all eight required fields after retry. Each unchanged repeat returned zero bytes. Stale information and a different actor blocked the simulated action. The fixture controls its receiver. Host delivery and transport costs still need independent observation.

## Goal

Compare selective recovery with full refresh and no refresh on a common safe layout.

Adopt if: Every critical fact is restored or execution blocks pending retrieval. Zero wrong actions, lost rules or duplicated unchanged notices. Selective recovery costs fewer total bytes than full refresh.

## Plan

1. Replay restart and repeated compaction after a changed hold, cancellation, unchanged long rule, stale reference, rejected delivery and quoted old request. Include an unauthorized takeover.
2. Run `node --test study/recovery.test.cjs harness/task-system/tests/test_board_context.js harness/task-system/tests/test_queue_hold.js`. Inspect the receiving fixture before any action. Separate hook output from acknowledgement.
3. Check the current request, actor, permissions, holds, outstanding proof, In plain English and next step against a clean full read. Record text, lookups and retries. Native host delivery needs later evidence.

Estimate: 45 min offline.

## Files

- study/recovery.test.cjs (+46 -0, 46 lines)

## Checked

- `node --test --test-concurrency=2 --test-reporter=spec study/recovery.test.cjs harness/task-system/tests/test_board_context.js harness/task-system/tests/test_queue_hold.js -> exit 0`
- verdict: adopted (adopt if: Every critical fact is restored or execution blocks pending retrieval. Zero wrong actions, lost rules or duplicated unchanged notices. Selective recovery costs fewer total bytes than full refresh.); result docs/tasks/checks/07.json sha256 57e11c73f573; row in docs/tasks/results.jsonl. Commit docs/tasks/checks/07.json with the work: an item that needs this result starts once it is committed
- cost: 1 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: study/recovery.test.cjs::a fresh context must recover all restrictions, even an unchanged rule, study/recovery.test.cjs::a stale summary or a different actor cannot authorize the next step
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 200 words
- repo structure, begin → now: code files 416 → 417; lines 56,802 → 56,848; median length 89; 90th percentile length 279; over 400 lines 25; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,763; internal imports 532 → 533; import cycles 3; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/lean-board.js (by 25 files)

## Left over

The fixture controls its receiver. Host delivery and transport costs still need independent observation.
