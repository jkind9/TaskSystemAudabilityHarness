---
verdict: adopted
session: 01a27174-790a-7123-9d0b-62652fc94ee5
task: 13
id: n14-integrate
title: Rehearse the combined workflow
status: done
rank: 14
waits_on: n13-stock
adopt_if: Document full pass and fail counts, missing coverage and the smallest defensible subset.
changed_by: 01a2713d-23b4-7ed2-a7d2-dac540cdddb1
---
# Rehearse the combined workflow

## Goal

Run isolated ordinary and queue regressions with fixed routing. Swap product labels, replay failures and compare components. Do not claim live quality.

## Plan

1. Use ../../docs/harness-investigation/next-stage.md, item n14-integrate. Allow 30 minutes. 2. Work offline here only and add the discriminating control. 3. Check with node --test harness/task-system/tests/test_fast_scenarios.js plus the new regression. Record outcome and limits.
