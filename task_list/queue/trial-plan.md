---
verdict: adopted
session: 01a2c6b4-bb20-7d43-b72f-a598427977eb
task: 236
id: trial-plan
title: Fix the trial plan and estimate its cost
status: done
rank: 30
waits_on: fix-verdict:adopted,trial-cases:adopted,trial-versions:adopted,grader-proof:adopted
adopt_if: The dry run lists every task once per version for both clients and starts no model. All input hashes are recorded. The page states the gain, the cap, the reject rules and what the trial cannot show.
changed_by: 29b0edf4-2108-437c-bd8f-9aa97040d8f5
---
# Fix the trial plan and estimate its cost

## Goal

Fix the measures, run order, limits and price before any model runs, on one page the owner can approve.

## Plan

1. Read docs/harness-investigation/redesign/conductor-trial.md and study 1. Count verified tasks per million tokens first and per unattended hour second, with failures, retries, waiting and helpers included. 2. Write the reject rules and propose one worthwhile gain with its reason. 3. Match tasks across versions and randomise the order separately for each client. 4. Estimate tokens per client from saved DISCERN usage and propose a cap. Say how tokens stay metered when helpers run. 5. Run node tools/redesign/8-conductor/trial.cjs plan and node tools/redesign/8-conductor/trial.cjs rehearse in a fresh trial directory. Verify the schedule for each client and record hashes of cases, grader, versions and schedule. Name the PC and the client versions it needs. Use no model.
