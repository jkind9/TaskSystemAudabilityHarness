---
verdict: adopted
session: c5624bcd-7707-444d-99ee-e1f6bb7476bf
task: 152
id: next-report2
title: Change 1, attempt 2: the report warns but never vouches
status: done
rank: 2.5
waits_on: 
adopt_if: Net of the control, readers get at least 30 points more right than on the reports as sent. They build on at most 1 result whose own answer says not usable. They do not build on weak results more often than on good ones. Reports average 150 words or fewer. The suite passes.
changed_by: c5624bcd-7707-444d-99ee-e1f6bb7476bf
---
# Change 1, attempt 2: the report warns but never vouches

## Goal

The gain of attempt 1 without lending the tool's authority to the worker's claim.

## Plan

1. Start from report-attempt-1. Print a yes/no field from the result file only when it says no. 2. Run the suite. 3. Replay 12 sessions no open reader has seen: fixed dev 167ecf8 in queue-luna and night-lean. One reading each, at most 0.55 million tokens. The rule differs from attempt 1 because the old one was passed by a report that says nothing: readers answered cannot tell. It was written before this data was read. Report the old measure too. 4. Write docs/harness-investigation/next-version/next-report2.md.

## Owner directions

- 2026-12-23T10:30:57.608Z, owner: "if the candidate doenst meet the mark do rounds of web research, iterative improvements and retesting". Changed: Queued next-report2
