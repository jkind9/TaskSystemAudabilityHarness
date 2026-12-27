---
skipped_because: The owner said timing matters less than token use, style and accuracy. style-pilot measures the reports by reader accuracy instead.
id: retry-reports-read
title: Time the eight reports after the retry
status: skipped
rank: 25
waits_on: retry-reports:adopted,owner: time the eight reports on a private copy of tools/redesign/2-language/read.md and record the actions
adopt_if: The next action is found sooner, with nothing important lost.
changed_by: 29b0edf4-2108-437c-bd8f-9aa97040d8f5
---
# Time the eight reports after the retry

## Goal

Time the eight reports after the retry

## Plan

1. Use the original paired timing rule in tools/redesign/gate/README.md. 2. Check actual reports for lost limits and unsupported claims. Revert the opening if it fails.
