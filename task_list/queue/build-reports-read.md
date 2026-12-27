---
skipped_because: The owner will not time reports. It also waited on build-reports, which ended inconclusive. style-pilot measures the reports by reader accuracy instead.
id: build-reports-read
title: Step 2: the owner times the paired reports
status: skipped
rank: 25
waits_on: build-reports:adopted,owner: time the eight reports on a private copy of tools/redesign/2-language/read.md and record the actions
adopt_if: The next action is found sooner, with nothing important lost.
changed_by: 29b0edf4-2108-437c-bd8f-9aa97040d8f5
---
# Step 2: the owner times the paired reports

## Goal

Step 2: the owner times the paired reports

## Plan

1. Use the paired timing rule in tools/redesign/gate/README.md. 2. Check the actual before and after reports for lost limits and unsupported claims. Revert the opening if it fails.
