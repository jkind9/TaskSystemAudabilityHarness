---
verdict: inconclusive
session: 01a2c6b4-bb20-7d43-b72f-a598427977eb
task: 238
id: trial-claude
title: Run the four versions on Claude Haiku 5.5
status: done
rank: 31
waits_on: trial-plan:adopted
adopt_if: Record as measured only when every scheduled session is accounted for within the cap. Missing sessions or an incomplete meter make it inconclusive.
changed_by: 29b0edf4-2108-437c-bd8f-9aa97040d8f5
---
# Run the four versions on Claude Haiku 5.5

## Goal

Compare neighbouring versions on Claude Code with the fixed plan.

## Plan

1. Verify every recorded hash before the first run. 2. Follow the schedule within trial-plan's cap. 3. Keep every attempt, failure and retry. Record which helpers ran and all their tokens. 4. Grade from outside. Never tune a version during the run.
