---
verdict: adopted
session: 01a2a92b-341d-7a80-a925-eee8d35020a9
task: 194
id: build-lists
title: Step 7: load a saved list as queue items
status: done
rank: 35
waits_on: build-hold:adopted
adopt_if: The gate says PASS and the harness tests pass. An interrupted load resumes by ID with no duplicates. If review two fails, review three still runs, the gap is shown and each agreed action is added once.
changed_by: 37a3a83d-4ef6-4831-b89b-66890df56f4c
---
# Step 7: load a saved list as queue items

## Goal

Step 7: load a saved list as queue items

## Plan

1. Apply 7-add-flow.patch. 2. Add the restart support it lacks. 3. Run node tools/redesign/7-flows/check.cjs private/redesign-build three times.
