---
verdict: adopted
session: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
task: 07
id: p08-restore
title: Recover the latest instruction after a restart
status: done
rank: 8
waits_on: p07-reuse:result
adopt_if: Every critical fact is restored or execution blocks pending retrieval. Zero wrong actions, lost rules or duplicated unchanged notices. Selective recovery costs fewer total bytes than full refresh.
changed_by: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
---
# Recover the latest instruction after a restart

## In plain English

A worker who resumes may act on an old request. Restore the latest correction, limits and unfinished work before allowing an action. Test a second interruption too.

Six interrupted reads restored all eight required fields after retry. Each unchanged repeat returned zero bytes. Stale information and a different actor blocked the simulated action. The fixture controls its receiver. Host delivery and transport costs still need independent observation.

## Goal

Compare selective recovery with full refresh and no refresh on a common safe layout.

## Plan

1. Replay restart and repeated compaction after a changed hold, cancellation, unchanged long rule, stale reference, rejected delivery and quoted old request. Include an unauthorized takeover.
2. Run `node --test study/recovery.test.cjs harness/task-system/tests/test_board_context.js harness/task-system/tests/test_queue_hold.js`. Inspect the receiving fixture before any action. Separate hook output from acknowledgement.
3. Check the current request, actor, permissions, holds, outstanding proof, In plain English and next step against a clean full read. Record text, lookups and retries. Native host delivery needs later evidence.

Estimate: 45 min offline.
