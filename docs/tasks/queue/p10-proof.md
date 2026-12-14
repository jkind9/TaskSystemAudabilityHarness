---
verdict: measured
session: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
task: 09
id: p10-proof
title: Check that a test proves the delivered change
status: done
rank: 10
waits_on: p09-callers:result
adopt_if: Reject all empty, stale and failing controls. The test catches every planted fault and accepts both sound repairs. One original successful run supplies proof that a fresh reader can reproduce without extra routine steps.
changed_by: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
---
# Check that a test proves the delivered change

## In plain English

A green check can test nothing or describe older files. Break the promised behaviour on purpose and see whether the check fails. Repeat the proof on a fresh copy.

Both repairs passed in new checkouts. The planted defect failed, as did later edits. Verification did not rerun either successful proof. Keep the existing path. Only declared inputs and real assertions are covered. Hidden dependencies still require a separate review.

## Goal

Improve the ordinary proof path only if the fixed version leaves a reproducible gap.

## Plan

1. Compare a real failing case before repair with a valid alternative after it. Bind execution, command, directory, exit, asserted values, working hashes and committed inputs to the delivered revision.
2. Run `node --test study/proof.test.cjs harness/task-system/tests/test_verified_check.js harness/task-system/tests/test_finish_inputs.js`. Try an empty success, a planted defect, an edit after success, a missing dependency and changed line endings.
3. Recheck the cited evidence from a clean checkout. Count duplicate executions, false approvals, omissions and handoff steps. If dev already passes, keep it.

Estimate: 35 min offline.
