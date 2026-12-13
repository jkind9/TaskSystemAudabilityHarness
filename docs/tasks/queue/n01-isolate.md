---
verdict: measured
session: 01a27174-790a-7123-9d0b-62652fc94ee5
task: 00
id: n01-isolate
title: Verify the private dev checkout
status: done
rank: 1
waits_on: 
adopt_if: Pinned dev and lab board confirmed. No link to installed files.
changed_by: 01a2713d-23b4-7ed2-a7d2-dac540cdddb1
---
# Verify the private dev checkout

## Goal

Check branch, board, tree, active paths and clean temporary homes. Record UTC cutoff and a baseline smoke test. Stop before editing if isolation fails.

## Plan

1. Use ../../docs/harness-investigation/next-stage.md, item n01-isolate. Allow 15 minutes. 2. Work offline here only and add the discriminating control. 3. Check with git rev-parse HEAD:harness plus the new regression. Record outcome and limits.
