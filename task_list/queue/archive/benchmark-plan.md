---
verdict: adopted
session: 01a2c6b4-bb20-7d43-b72f-a598427977eb
task: 231
id: benchmark-plan
title: Choose a separate benchmark for each claim
status: done
rank: 8
waits_on: use-cases:adopted,workflow-spec:adopted,route-plan:adopted
adopt_if: Each claim has a primary measure, rejecting example, control, budget and decision rule. The schedule names the exact conditions and hides expected answers.
changed_by: 01a2c691-4ef9-7743-9f94-37168a6b7476
---
# Choose a separate benchmark for each claim

## Goal

Agree on cases, fair comparisons and decision rules before seeing answers.

## Plan

1. Follow docs/evaluation.md. Inventory existing tests with git ls-files tools/redesign tools/discern. 2. Select or build separate tasks for language, coding, dialogue, orchestration, routing, transfer and audit. 3. Freeze practice splits, unseen tasks, paired repeats, minimum gains, exclusions and cost caps. Keep rules.json unchanged.
