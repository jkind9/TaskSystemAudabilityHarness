---
verdict: measured
session: 01a2c71b-7604-76a0-9648-eec90aa27a35
task: 251
id: offline-scorecard
title: Update the full evidence scorecard after the offline checks
status: done
rank: 18.01
waits_on: audit-rehearsal,cost-rehearsal,practice-workers,practical-runner,delegation-rehearsal
adopt_if: Each row is accounted for and unsupported claims remain held. This checkpoint grants no launch or release permission.
changed_by: 01a2c71b-7604-76a0-9648-eec90aa27a35
---
# Update the full evidence scorecard after the offline checks

## Goal

Which findings can be used now and what evidence is still missing for each part?

## Plan

1. Use git show and task_list/results.jsonl to verify new evidence and exact revisions. Preserve the task 243 snapshot. 2. Write a dated full scorecard in docs/harness-investigation/build/offline-scorecard.md with the observed, historical, simulated and untested evidence side by side. Separate core, each addition, each route and each skill. Include costs and next tests. 3. Check local links, controls and counts independently. Zero benchmark calls. Keep the formal decision and replay waits intact.

## Owner directions

- 2026-12-30T13:38:49.116Z, owner: "summarise where we are, how its going and lets wrap up and handover when its a good time. Ensuring the git is upto date, the docs are upto date and the direction and progress is clear". Changed: Rank offline-scorecard at 18.01
