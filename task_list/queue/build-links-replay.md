---
skipped_because: The 85 private records are on a PC the owner will not use for this. gate-audit opens every candidate citation in 128 new runs instead. The 79 exact and 6 uncited result stays unverified.
id: build-links-replay
title: Step 1: replay the 85 saved records
status: skipped
rank: 23
waits_on: build-links:adopted,owner: run this on the first PC, which holds the private records
adopt_if: 79 exact links and six uncited results.
changed_by: 29b0edf4-2108-437c-bd8f-9aa97040d8f5
---
# Step 1: replay the 85 saved records

## Goal

Step 1: replay the 85 saved records

## Plan

1. On the first PC verify the baseline and the exact repair commit in clean copies. Follow the replay command in tools/redesign/gate/README.md. 2. If the inputs are missing, keep the hold. On a confirmed miss revert only the repair and rerun affected checks.
