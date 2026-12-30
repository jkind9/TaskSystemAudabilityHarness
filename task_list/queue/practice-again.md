---
id: practice-again
title: Repeat the practice coding run after the unreadable-folder fix
status: queued
rank: 19
waits_on: core-parity:adopted,grader-proof:adopted,practice-workers:adopted,cost-rehearsal:adopted
adopt_if: All four sessions are graded. The candidate closes both items in each of its sessions. If it does not, the report names the cause.
changed_by: 632b3925-1f18-4ede-a963-fe4262ae8520
---
# Repeat the practice coding run after the unreadable-folder fix

## Goal

Show that a full coding session now finishes both items. Before the fix the candidate stopped after one and passed 4 of 50 checks.

## Plan

1. Recheck isolation, Haiku allowance and metering before launch. Run node tools/discern/coding.cjs run --name practice-again --arms c423e6b,2f06f5c --problems file_backup,etl_pipeline --cap 25. 2. Grade it with coding.cjs grade practice-again. 3. Confirm or revise the proposed 100 million cap using actual practice costs before freezing it. 4. Never open the eight reserved problems.
