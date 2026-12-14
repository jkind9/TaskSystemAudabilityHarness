---
id: p14-task
title: Honor an explicit model choice on an ordinary task
status: queued
rank: 14
waits_on: p13-handoff:result
adopt_if: Every simulated valid assignment matches exactly. Every unsupported choice holds with a reason. Missing or mismatched receipts invalidate comparison. No silent switch or added step for ordinary default work.
changed_by: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
---
# Honor an explicit model choice on an ordinary task

## In plain English

The owner may choose who handles a task. Compare that choice with a separate record of who actually ran it. Stop visibly when the choice is unavailable.

## Goal

Simulate a fixed task assignment with an approved default and no automatic fallback.

## Plan

1. Compare unchanged default behavior with one explicit assignment. Freeze role, allowed data, tools, context, version, effort, deadline, review budget and restrictions. Simulate supported and unavailable choices.
2. Run `node --test study/task-choice.test.cjs harness/task-system/tests/test_queue_routing.js`. Try an alias, a mismatched or missing receipt, a restart and an unapproved replacement. Keep the default case unchanged.
3. Save requested and simulated actual identity, reason for exclusion, attempt, reservation and outcome. Do not launch a client. Real identity requires an independent provider receipt.

Estimate: 35 min offline.
