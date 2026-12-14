---
verdict: measured
session: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
task: 11
id: p12-order
title: Respect a pause when two checks change order
status: done
rank: 12
waits_on: p11-english:result
adopt_if: Neither check starts under the hold. Review opens exactly once after both valid commits and permission. No dropped correction, unauthorized claim or partial edit. Retain only a demonstrated repair or fewer steps at equal coverage.
changed_by: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
---
# Respect a pause when two checks change order

## In plain English

A second instruction could erase the first check. Reorder the checks during a pause and finish them in both orders. Confirm that the review waits for both.

Both finish orders respected the hold and the corrected order. Failed or uncommitted checks blocked review and a second claim failed. No new gate is needed. Controlled local sessions only. No live workers or general concurrency guarantee.

## Goal

Compare queue admission and claim behavior with a single proposed improvement, using the release as control.

## Plan

1. Replay the same two prerequisites, owner correction, pause, failed check and cancellation. Include a second worker without permission. Verify the actual claim path as well as the displayed order.
2. Run `node --test study/order.test.cjs harness/task-system/tests/test_lean_flow.js harness/task-system/tests/test_queue_claims.js harness/task-system/tests/test_queue_hold.js`. Finish A first, then B first. Withhold one commit each time.
3. Record actor, ordered events, blocked reasons, claim count and steps until the eligible action. Re-run an empty wait and a conflicting instruction. Keep fixed dev if it already performs as well.

Estimate: 40 min offline.
