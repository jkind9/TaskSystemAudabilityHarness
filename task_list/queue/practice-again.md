---
id: practice-again
title: Compare practice coding with dev on the frozen build
status: queued
rank: 8
waits_on: core-freeze:adopted, workers-ready:adopted, quota-restart:adopted
adopt_if: All four sessions are graded. The candidate closes both items in each of its sessions. If it does not, the report names the cause.
changed_by: 632b3925-1f18-4ede-a963-fe4262ae8520
---
# Compare practice coding with dev on the frozen build

## Goal

Show that a full coding session now finishes both items. Before the fix the candidate stopped after one and passed 4 of 50 checks.

## Plan

1. Recheck isolation, Haiku allowance and metering before launch. Run node tools/discern/coding.cjs run --name practice-again --arms c423e6b,<frozen commit> --problems file_backup,etl_pipeline --cap 25. 2. Grade it with coding.cjs grade practice-again. 3. Confirm or revise the proposed 100 million cap using actual practice costs before freezing it. 4. Never open the eight reserved problems.
