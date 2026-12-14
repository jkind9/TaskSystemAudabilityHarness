---
id: i04-model
title: Route tasks and stages to an explicit model
status: queued
rank: 4
waits_on: i03-context
adopt_if: Explicit pins persist. Conflicts stop with a reason, a recommendation cannot claim work and the default stays unchanged.
changed_by: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
---
# Route tasks and stages to an explicit model

## In plain English

A worker can claim a model it is not using. Keep the requested identity with the task. Check the available worker identity before claim and handover.

## Goal

Implement task and stage choice, including an offline recommendation from supplied capability, cost and allowance evidence.

## Plan

1. Compare manual pins, defaults, conflicting identities, restart, takeover, stale data and cost constraints. Never launch a model or enable live switching.
2. Run `node --test harness/task-system/tests/test_candidate_model.js harness/task-system/tests/test_queue_routing.js` and related checks. Compare against the unchanged baseline.
3. Save the evidence and commit locally.
