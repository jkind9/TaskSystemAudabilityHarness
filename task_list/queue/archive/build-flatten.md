---
verdict: adopted
session: 01a2a92b-341d-7a80-a925-eee8d35020a9
task: 191
id: build-flatten
title: Limit every function to three nested levels
status: done
rank: 32
waits_on: build-cut-commands
adopt_if: The gate counts no function nested over three levels in task-system, checks and hooks, and the harness tests pass.
changed_by: 37a3a83d-4ef6-4831-b89b-66890df56f4c
---
# Limit every function to three nested levels

## Goal

Limit every function to three nested levels

## Plan

1. Use node --expose-internals tools/redesign/gate/depth.cjs on each production folder. Check Python with depth.py. 2. Try early returns first. One file per commit. 3. Separate record storage (board.js) from assignment (claim.js).
