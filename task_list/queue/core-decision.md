---
id: core-decision
title: Decide whether the smaller core goes onto dev
status: queued
rank: 10
waits_on: core-freeze:adopted,practice-again,second-look-2
adopt_if: All 22 sessions are accounted for. Each candidate coding session closes both items. Its mean quick score is at most 0.3 of 3 below dev. Its total raw tokens are no higher than dev. Otherwise keep dev and name the next repair.
changed_by: 91b5b0a9-96e0-4fc2-9830-0e3ceb8fbffb
---
# Decide whether the smaller core goes onto dev

## Goal

Is the smaller core safe enough to use every day?

## Plan

1. Fill in the offline scorecard for the frozen commit. 2. Apply the rule as written. State what the small sample cannot show. 3. Write one page with the result, cost, limits and recommendation. Install nothing.
