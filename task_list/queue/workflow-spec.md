---
verdict: adopted
session: 01a2c6b4-bb20-7d43-b72f-a598427977eb
task: 227
id: workflow-spec
title: Define one optional workflow and its specialist inputs
status: done
rank: 6
waits_on: use-cases:adopted
adopt_if: Both examples use one workflow, preserve unaffected approvals and recover missing evidence without rebuilding. A solo edit needs no helper.
changed_by: 01a2c691-4ef9-7743-9f94-37168a6b7476
---
# Define one optional workflow and its specialist inputs

## Goal

Keep the board as the only owner of claims and history.

## Plan

1. Trace docs/workflow.md through one export fix and one game change. 2. Map each step to existing task commands, worker briefs and evidence. 3. Use task.js queue --help to distinguish supported behaviour from proposed changes. Record where approval or check evidence expires.
