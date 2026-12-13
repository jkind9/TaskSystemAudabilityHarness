---
verdict: adopted
session: 01a27174-790a-7123-9d0b-62652fc94ee5
task: 05
id: n06-ordinary
title: Verify an ordinary change once
status: done
rank: 6
waits_on: n05-closure
adopt_if: Sound alternative passes. Mutated and stale evidence fail. Simple work stays simple.
changed_by: 01a2713d-23b4-7ed2-a7d2-dac540cdddb1
---
# Verify an ordinary change once

## Goal

Capture command, child exit, input revision, failures, omissions and purpose. Check two callers and a preserved constraint. Reject stale and empty proof.

## Plan

1. Use ../../docs/harness-investigation/next-stage.md, item n06-ordinary. Allow 35 minutes. 2. Work offline here only and add the discriminating control. 3. Check with node --test harness/task-system/tests/test_verified_check.js plus the new regression. Record outcome and limits.
