---
verdict: adopted
session: 01a27174-790a-7123-9d0b-62652fc94ee5
task: 03
id: n04-arguments
title: Preserve checks and waits
status: done
rank: 4
waits_on: n03-grade
adopt_if: No lost field, premature release or partial write.
changed_by: 01a2713d-23b4-7ed2-a7d2-dac540cdddb1
---
# Preserve checks and waits

## Goal

Test repeated arguments, nested quotes, commas and test flags. Preserve multiple checks and prerequisites or reject atomically.

## Plan

1. Use ../../docs/harness-investigation/next-stage.md, item n04-arguments. Allow 30 minutes. 2. Work offline here only and add the discriminating control. 3. Check with node --test harness/task-system/tests/test_lean_flow.js plus the new regression. Record outcome and limits.
