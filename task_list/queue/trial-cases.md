---
verdict: adopted
session: 632b3925-1f18-4ede-a963-fe4262ae8520
task: 209
id: trial-cases
title: Build the trial cases and an outside grader
status: done
rank: 28
waits_on: 
adopt_if: The grader accepts all 15 good states and rejects all 15 bad states in three identical runs. A search of each worker folder finds no answer or grader file.
changed_by: 29b0edf4-2108-437c-bd8f-9aa97040d8f5
---
# Build the trial cases and an outside grader

## Goal

Give all four versions the same work and grade the finished files without trusting any worker's report.

## Plan

1. Read docs/harness-investigation/redesign/conductor-trial.md. Write 15 small tasks under tools/redesign/8-conductor/cases with three of each kind. The kinds are a small solo fix, independent changes that clash when combined, a misleading success report, a worker interruption and an owner pause. 2. Write one grader that reads final files and the queue log. It must never read the worker's verdict. 3. Save a good and a bad finished state for each task. 4. Keep answers and grader outside the worker's folder. Use no model.
