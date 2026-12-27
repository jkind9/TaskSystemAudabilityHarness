---
verdict: adopted
session: 632b3925-1f18-4ede-a963-fe4262ae8520
task: 218
id: prep-audit
title: Write the freeze and citation checks before the runs
status: done
rank: 20
waits_on: 
adopt_if: The freeze script records hashes and fails after any recorded file changes. The citation script finds a planted wrong commit and accepts a right one, and it accounts for all nine candidate runs of the first look.
changed_by: 632b3925-1f18-4ede-a963-fe4262ae8520
---
# Write the freeze and citation checks before the runs

## Goal

Make the evidence audit a script fixed before any comparison result exists.

## Plan

1. tools/redesign/gate/freeze.cjs writes and verifies commits, tool hashes, inputs, client and runtime versions. 2. tools/redesign/gate/citations.cjs opens every commit a candidate record or closing message cites and compares the answer with the scored file. 3. Test both without a model.
