---
id: practice-again
title: Repeat the practice coding run after the unreadable-folder fix
status: queued
rank: 19
waits_on: 
adopt_if: All four sessions are graded. The candidate closes both items in each of its sessions. If it does not, the report names the cause.
changed_by: 632b3925-1f18-4ede-a963-fe4262ae8520
---
# Repeat the practice coding run after the unreadable-folder fix

## Goal

Show that a full coding session now finishes both items. Before the fix the candidate stopped after one and passed 4 of 50 checks.

## Plan

1. Run: node tools/discern/coding.cjs run --name practice-again --arms c423e6b,2f06f5c --problems file_backup,etl_pipeline --cap 25. 2. Grade it with coding.cjs grade practice-again. 3. Raise the coding cap in tools/redesign/gate/README.md from 55 to 100 million, because 16 sessions need about 71. 4. Never open the eight reserved problems.
