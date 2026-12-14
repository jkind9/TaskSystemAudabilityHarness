---
verdict: adopted
session: 01a273d4-21e6-7312-8801-9d140959a32e
task: 06
id: r07-handoff
title: Check what the next worker can actually use
status: done
rank: 7
waits_on: r06-proof:adopted
adopt_if: A fresh reader can reconstruct delivery. No private file, overwritten peer edit, early release or duplicate result. No automatic publisher.
changed_by: 01a27174-790a-7123-9d0b-62652fc94ee5
---
# Check what the next worker can actually use

## Goal

Verify that finished work, its explanation and the correct next step travel together.

## In plain English

A colleague should see the right result after a restart. Keep private files and another person's edits out of the change, and never report the same job twice.

## Plan

1. Test first commit, intervening edits, staged deletion, ignored input, stale result and lost acknowledgement in temporary repositories. 2. Fix demonstrated delivery errors only. Keep explicit commit authority. 3. From harness run node --test task-system/tests/test_queue_integrity.js task-system/tests/test_queue_gate_recovery.js task-system/tests/test_verified_check.js plus the new controls.
