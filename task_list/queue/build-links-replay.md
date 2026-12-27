---
id: build-links-replay
title: Step 1: replay the 85 saved records
status: queued
rank: 23
waits_on: build-links:adopted,owner: run this on the first PC, which holds the private records
adopt_if: 79 exact links and six uncited results.
changed_by: 37a3a83d-4ef6-4831-b89b-66890df56f4c
---
# Step 1: replay the 85 saved records

## Goal

Step 1: replay the 85 saved records

## Plan

1. On the first PC verify the baseline and the exact repair commit in clean copies. Follow the replay command in tools/redesign/gate/README.md. 2. If the inputs are missing, keep the hold. On a confirmed miss revert only the repair and rerun affected checks.
