---
verdict: adopted
session: 01a2a92b-341d-7a80-a925-eee8d35020a9
task: 201
id: check-tagged
title: Check both skipped version tests on a copy with the real tags
status: done
rank: 16
waits_on: retry-reports
adopt_if: The harness tree matches the retained private build. Both original version tests run and pass with zero skips.
changed_by: 01a2a92b-341d-7a80-a925-eee8d35020a9
---
# Check both skipped version tests on a copy with the real tags

## Goal

Check both skipped version tests on a copy with the real tags

## Plan

1. Clone the local history bundle in a scratch area. 2. Use the exact retained harness tree with original v1 and v2 tags. 3. Repeat version transitions three times and check for leakage.
