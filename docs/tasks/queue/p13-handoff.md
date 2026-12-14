---
verdict: measured
session: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
task: 12
id: p13-handoff
title: Recover a committed result without duplicating it
status: done
rank: 13
waits_on: p12-order:result
adopt_if: Exactly one durable result. Zero duplicate effects, private files, lost edits, early claims or false passes. All eight facts match. Require a recovered missing fact or fewer recovery actions before keeping a change.
changed_by: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
---
# Recover a committed result without duplicating it

## In plain English

A worker can stop after saving work but before hearing that it arrived. Let another reader check what happened. Preserve a peer edit and keep the next review unclaimed.

Two local retries found one commit. A clean reader recovered eight facts. Review remained unclaimed and the peer edit and ignored file stayed out of the delivery. The retries checked for an existing result. No automatic publishing or arbitrary crash recovery was tested.

## Goal

Test interruption and reconstruction from the delivered files without chat.

## Plan

1. Compare fixed dev with one recovery change. Stop immediately before commit and after commit before acknowledgement. Supply a peer edit, an ignored private file, a stale result, one failed check and a pending review.
2. Run `node --test study/handoff.test.cjs harness/task-system/tests/test_delivery.js harness/task-system/tests/test_session_handoff.js`. Retry twice on disposable local references. Inspect `git log --oneline --all` and the delivered files in a new checkout.
3. Ask the independent checker for owner, latest instruction, decision, timing, failed or pending check, proof, limits and next authorized step. Count repeated reads and recovery actions.

Estimate: 45 min offline.
