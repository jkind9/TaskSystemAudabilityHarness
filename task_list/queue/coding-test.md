---
id: coding-test
title: Test small edits and the next change to the same code
status: queued
rank: 122
waits_on: later-work:adopted, grader-proof:adopted, core-parity:adopted, report-evidence:adopted, billing-restart:adopted
adopt_if: Both changes have independent results. Tests reject seeded defects. Reserved comparison tasks stay hidden and code counts are secondary.
changed_by: 01a2c691-4ef9-7743-9f94-37168a6b7476
---
# Test small edits and the next change to the same code

## Goal

Measure ordinary coding and maintainability outside the reserved coding set.

## Plan

1. Require a working coding runner, independently sealed unseen cases, isolation, verified allowance and complete billing. Run the frozen benchmark-plan.md schedule against plain, current and small builds. 2. Run nonempty hidden tests, preserve unrelated edits and assign a follow-up change to a fresh context after each accepted edit. 3. Score correctness, regressions, scope, effort and cost per success. Count initial misses in the joint score.
