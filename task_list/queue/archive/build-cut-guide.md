---
verdict: adopted
session: 01a2a92b-341d-7a80-a925-eee8d35020a9
task: 186
id: build-cut-guide
title: Step 4: fold the queue guide into help
status: done
rank: 28
waits_on: build-warnings
adopt_if: The gate says PASS and the harness tests pass. Text to read falls by at least 500 tokens.
changed_by: 37a3a83d-4ef6-4831-b89b-66890df56f4c
---
# Step 4: fold the queue guide into help

## Goal

Step 4: fold the queue guide into help

## Plan

1. Move what a worker needs into queue --help. 2. Remove the experiment-queue skill and references to it. 3. Shorten the messages the gate scenario shows most.
