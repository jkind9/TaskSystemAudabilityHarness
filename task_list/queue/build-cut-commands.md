---
verdict: adopted
session: 01a2a92b-341d-7a80-a925-eee8d35020a9
task: 190
id: build-cut-commands
title: Step 4: retire the eight old commands
status: done
rank: 31
waits_on: build-cut-extras
adopt_if: The gate says PASS and the harness tests pass. No remaining file calls a removed command.
changed_by: 37a3a83d-4ef6-4831-b89b-66890df56f4c
---
# Step 4: retire the eight old commands

## Goal

Step 4: retire the eight old commands

## Plan

1. First move the tests for scope, staging, failed commits, bad flags, missing Git and personal settings to the commands that stay. 2. Remove new, start, move, ready, verify, audit, renumber and lint, and unused hooks.
