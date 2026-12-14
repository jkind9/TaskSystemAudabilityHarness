---
verdict: adopted
session: 01a273d4-21e6-7312-8801-9d140959a32e
task: 01
id: r02-arguments
title: Keep every check and prerequisite
status: done
rank: 2
waits_on: r01-baseline:adopted
adopt_if: Neither order releases early. No partial change. The existing owner example survives.
changed_by: 01a27174-790a-7123-9d0b-62652fc94ee5
---
# Keep every check and prerequisite

## Goal

Repair repeated options in the task command.

## In plain English

A second requirement can erase the first. Keep both, refuse conflicting instructions before writing anything and make sure the next job really waits.

## Plan

1. Reproduce both orders, quoted commas, conflicting goals, empty waits and child flags. Use Overnight 119 at 59f7f31 as evidence. 2. Apply only the parser repair in task-system/lean.js. 3. Run node --test harness/task-system/tests/test_lean_flow.js harness/task-system/tests/test_queue_gate_recovery.js and inspect saved records.
