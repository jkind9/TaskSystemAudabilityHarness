---
id: release-decision
title: Decide separately on the core, orchestration and each skill
status: queued
rank: 148
waits_on: later-work:adopted, replay-audit, gate-decision, core-parity, trial-decision
adopt_if: The frozen gate and audit pass, current behaviour is protected and each included claim meets its threshold. Missing evidence keeps dev. No installation follows.
changed_by: 01a2c691-4ef9-7743-9f94-37168a6b7476
---
# Decide separately on the core, orchestration and each skill

## Goal

Recommend a minimal distribution or retain the existing version.

## Plan

1. Match every report to its exact revision. Rerun affected tests on the proposed combination. 2. Complete every row of docs/harness-investigation/build/release-scorecard.md under docs/evaluation.md. Include the original gate, failures, costs, unknowns and evidence for each keep, revise or omit decision by feature and provider. 3. Queue bounded repairs and a fresh evaluation for unresolved claims. Never reuse exposed cases for confirmation.
