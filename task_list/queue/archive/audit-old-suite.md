---
verdict: adopted
session: 01a2a92b-341d-7a80-a925-eee8d35020a9
task: 202
id: audit-old-suite
title: Classify failures from the old tests
status: done
rank: 17
waits_on: check-tagged
adopt_if: Full diagnostics account for the old failure count. Trace changed expectations to decisions and retained tests. Hold unexplained failures for review.
changed_by: 01a2a92b-341d-7a80-a925-eee8d35020a9
---
# Classify failures from the old tests

## Goal

Classify failures from the old tests

## Plan

1. Use a disposable copy of 8c2176d with the original tests. 2. Preserve diagnostics without the display cutoff. 3. Classify failures and check retained safeguards. Do not amend any frozen comparison inputs.
