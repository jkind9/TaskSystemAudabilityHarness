---
verdict: adopted
session: 01a2c6b4-bb20-7d43-b72f-a598427977eb
task: 225
id: current-dev
title: Identify the installed fixes the smaller build must keep
status: done
rank: 2
waits_on: use-cases:adopted
adopt_if: Every relevant change has a repeatable test or a reason for exclusion. The historical baseline stays c423e6b.
changed_by: 01a2c691-4ef9-7743-9f94-37168a6b7476
---
# Identify the installed fixes the smaller build must keep

## Goal

Establish current development and installed baselines beside the original comparison.

## Plan

1. Run git log c423e6b..dev --oneline -- harness and git -C private/redesign-build rev-parse HEAD. 2. Identify the installed revision separately. Map fixes for Git LFS, Windows locks, shell writes, snapshots, test summaries and C++ to tests. 3. Record commits, profiles and differences without altering either baseline.
