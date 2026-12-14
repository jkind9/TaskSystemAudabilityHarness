---
id: i01-proof
title: Catch false success and show the decisive check
status: queued
rank: 1
waits_on: 
adopt_if: Both false successes stay open. A valid check closes once with an accessible record. A changed record fails.
changed_by: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
---
# Catch false success and show the decisive check

## In plain English

A command can exit successfully with a broken comparison. Check the recorded values and test counts. Preserve the full proof when the task stays open.

## Goal

Reject contradictory evidence in the actual finish path. Show what failed even in long logs.

## Plan

1. Compare broken, empty, successful and unrelated commands with the frozen product. Keep every failure recoverable by hash. Exercise the real queue and ordinary task commands.
2. Run `node --test harness/task-system/tests/test_candidate_proof.js harness/task-system/tests/test_verified_check.js` and related checks. Compare against the unchanged baseline.
3. Save the evidence and commit locally.

## Owner directions

- 2026-12-14T12:03:56.351Z, owner: "right well time to implment the changes we expect to be improvements in temrs of accuracy, language, dynamic ocntext injection adn model routing". Changed: Queued i01-proof
