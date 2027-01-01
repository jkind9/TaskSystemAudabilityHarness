---
skipped_because: The owner agreed on 1 January 2027 to drop it. The six-day comparison replaces it.
id: practice-again
title: Compare practice coding with dev on the frozen build
status: skipped
rank: 8
waits_on: core-freeze:adopted, workers-ready:adopted, quota-restart:adopted
adopt_if: All four sessions are graded. The candidate closes both items in each of its sessions. If it does not, the report names the cause.
changed_by: 458865af-8c39-43a9-8888-fd00ede82cb0
---
# Compare practice coding with dev on the frozen build

## Goal

Show that a full coding session now finishes both items. Before the fix the candidate stopped after one and passed 4 of 50 checks.

## Plan

1. Recheck isolation, Haiku allowance and metering before launch. Run node tools/discern/coding.cjs run --name practice-again --arms c423e6b,<frozen commit> --problems file_backup,etl_pipeline --cap 25. 2. Grade it with coding.cjs grade practice-again. 3. Confirm or revise the proposed 100 million cap using actual practice costs before freezing it. 4. Never open the eight reserved problems.
