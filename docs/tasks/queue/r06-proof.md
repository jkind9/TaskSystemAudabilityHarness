---
verdict: adopted
session: 01a273d4-21e6-7312-8801-9d140959a32e
task: 05
id: r06-proof
title: Tie ordinary checks to the files people receive
status: done
rank: 6
waits_on: r05-closure:adopted
adopt_if: A meaningful passing check runs once. Wrong, missing and stale evidence cannot count as current. Simple tasks keep their existing path.
changed_by: 01a27174-790a-7123-9d0b-62652fc94ee5
---
# Tie ordinary checks to the files people receive

## Goal

Make verification usable once and distinguish current proof from an old pass.

## In plain English

A test can pass even when it checked nothing or the code changed afterwards. Show what ran, which behaviour it checked and whether the delivered files still match.

## Plan

1. Try two callers, an alternative repair, a broken caller, empty proof and a later edit. 2. Record invocation, folder, purpose, inputs, child exit and omissions. Check working and committed bytes including Windows line endings. 3. Run node --test harness/task-system/tests/test_verified_check.js harness/task-system/tests/test_lean_flow.js on fresh fixtures.
