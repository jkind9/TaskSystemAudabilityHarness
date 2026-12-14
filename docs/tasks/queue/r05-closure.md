---
verdict: adopted
session: 01a273d4-21e6-7312-8801-9d140959a32e
task: 04
id: r05-closure
title: Start only when ready and bound slow checks
status: done
rank: 5
waits_on: r04-recovery:adopted
adopt_if: No premature start, orphan or false success. A retry preserves work and can recover a genuinely published receipt.
changed_by: 01a27174-790a-7123-9d0b-62652fc94ee5
---
# Start only when ready and bound slow checks

## Goal

Wait for the initial file snapshot and make interrupted checks safe to retry.

## In plain English

A worker can start too soon or wait forever for a check. Delay the start message until the files are recorded and show which checks still need attention.

## Plan

1. Inject slow or missing capture and a stalled analyzer with a child process in a disposable project. 2. Bound execution and cleanup. Save the cause, preserve passed checks and reject incomplete required checks. 3. From harness run node --test task-system/tests/test_lean_checks.js task-system/tests/test_finish_inputs.js task-system/tests/test_verified_check.js.
