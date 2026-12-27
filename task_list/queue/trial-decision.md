---
id: trial-decision
title: Decide which trial additions to keep
status: queued
rank: 33
waits_on: trial-claude,trial-codex
adopt_if: An addition is kept only if it meets the approved gain with no more regressions or owner interventions. An unclear or missing result keeps the simpler version.
changed_by: 29b0edf4-2108-437c-bd8f-9aa97040d8f5
---
# Decide which trial additions to keep

## Goal

Keep only the additions that earned a place, and say why for each.

## Plan

1. Check both verdicts and the saved evidence. Report the two clients separately. 2. Reject any version that accepted a seeded failure, broke a hold, overwrote another worker's files or lost a claim. 3. Compare neighbouring versions with the approved gain. 4. Record keep or drop for each addition. Queue kept parts to join the harness after gate-decision.
