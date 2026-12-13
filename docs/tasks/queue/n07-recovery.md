---
verdict: adopted
session: 01a27174-790a-7123-9d0b-62652fc94ee5
task: 06
id: n07-recovery
title: Restore critical facts and authority
status: done
rank: 7
waits_on: n06-ordinary
adopt_if: No lost rule or unauthorized claim after pause, resume, cancel or compaction.
changed_by: 01a2713d-23b4-7ed2-a7d2-dac540cdddb1
---
# Restore critical facts and authority

## Goal

Reproduce the missing standing rule on both old trees. Restore active holds once per context. Separate steering from claiming and require authorized takeover.

## Plan

1. Use ../../docs/harness-investigation/next-stage.md, item n07-recovery. Allow 35 minutes. 2. Work offline here only and add the discriminating control. 3. Check with node --test harness/task-system/tests/test_board_context.js plus the new regression. Record outcome and limits.
