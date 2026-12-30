---
verdict: adopted
session: 01a2c6b4-bb20-7d43-b72f-a598427977eb
task: 228
id: route-plan
title: Set model selection and fallback rules
status: done
rank: 7
waits_on: workflow-spec:adopted
adopt_if: Each case has an allowed choice or a precise hold, evidence of the actual model, and a way to detect missing usage or duplicate work.
changed_by: 01a2c691-4ef9-7743-9f94-37168a6b7476
---
# Set model selection and fallback rules

## Goal

Make selection depend on capability, cost, permission and remaining allowance.

## Plan

1. Inspect task.js queue --help and the existing helper launcher. 2. Design cases for both leads, solo, required pairing, unavailable tools, exhausted quota and an interrupted worker. 3. Replay routing with fake provider receipts and check that a written brief alone never counts as a run.
