---
verdict: inconclusive
session: 01a2a92b-341d-7a80-a925-eee8d35020a9
task: 183
id: build-reports
title: Step 2: put the next action first in reports
status: done
rank: 24
waits_on: build-links
adopt_if: The gate says PASS and the harness tests pass. The opening states the action and reason. Preserve limits, faults, evidence and uncertainty. Add no unsupported alarms.
changed_by: 37a3a83d-4ef6-4831-b89b-66890df56f4c
---
# Step 2: put the next action first in reports

## Goal

Step 2: put the next action first in reports

## Plan

1. Open closing reports and records with the next action, why, and what could change it. 2. Let the worker edit that opening. 3. Save one before and after pair from the same scenario. Check that both link to the same evidence.
