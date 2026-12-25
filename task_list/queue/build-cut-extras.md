---
verdict: adopted
session: 01a2a92b-341d-7a80-a925-eee8d35020a9
task: 189
id: build-cut-extras
title: Step 4: move optional tools out of routine use
status: done
rank: 30
waits_on: build-cut-catalogue
adopt_if: The gate says PASS and the harness tests pass.
changed_by: 37a3a83d-4ef6-4831-b89b-66890df56f4c
---
# Step 4: move optional tools out of routine use

## Goal

Step 4: move optional tools out of routine use

## Plan

1. Move diagrams, usage totals, project checks, worktree tools, prose and dead-code scans, release tools and benchmarks, one per commit. 2. Move their tests with them.
