---
id: retry-reports-read
title: Time the eight reports after the retry
status: queued
rank: 25
waits_on: retry-reports:adopted,owner: time the eight reports on a private copy of tools/redesign/2-language/read.md and record the actions
adopt_if: The next action is found sooner, with nothing important lost.
changed_by: 01a2a92b-341d-7a80-a925-eee8d35020a9
---
# Time the eight reports after the retry

## Goal

Time the eight reports after the retry

## Plan

1. Use the original paired timing rule in tools/redesign/gate/README.md. 2. Check actual reports for lost limits and unsupported claims. Revert the opening if it fails.
