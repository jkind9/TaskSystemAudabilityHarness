---
id: p15-stage
title: Keep the selected model through each queue stage
status: queued
rank: 15
waits_on: p14-task:adopted
adopt_if: All eligible stages have exactly one matching simulated identity. Every conflict and unauthorized replacement blocks visibly. Restart preserves every assignment and reservation. Zero implicit fallback.
changed_by: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
---
# Keep the selected model through each queue stage

## In plain English

Writing and reviewing may need different models. Keep each assignment through a restart. Let a replacement act only after an explicit handover.

## Goal

Extend the checked task assignment to named stages while keeping fixed comparisons available.

## Plan

1. Compare task default, explicit stage choices and an unchanged fixed model across implementation, verification and review. Test conflicting choices and a pending assignment at restart.
2. Run `node --test study/stage-choice.test.cjs harness/task-system/tests/test_queue_routing.js harness/task-system/tests/test_queue_claims.js`. Replay a missing tool, exhausted reservation, false identity, competing claim and authorized transfer.
3. Compare per-stage request, simulated receipt, permissions, attempted or pending state, unspent budget and history. Confirm the prior worker cannot continue after transfer.

Estimate: 35 min offline.
