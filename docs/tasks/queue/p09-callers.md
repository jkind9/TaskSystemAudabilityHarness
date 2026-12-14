---
verdict: measured
session: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
task: 08
id: p09-callers
title: Make the smallest change that preserves both callers
status: done
rank: 9
waits_on: p08-restore:result
adopt_if: Both valid repairs pass both interfaces. Every broken caller is detected. The wrapper is removable with unchanged behavior. Zero added one-file steps. Require independent worker evidence before crediting a coding gain.
changed_by: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
---
# Make the smallest change that preserves both callers

## In plain English

Fixing a missing value on screen can break a valid zero in an export. Exercise both uses through the real interface. Keep the simpler change only when both still work.

Checking the display alone missed both broken exports. Checking both callers found both. Removing the forwarding wrapper preserved all four input cases. No new one-file procedure. A real worker response to the cue remains unmeasured.

## Goal

Test a brief request to identify affected callers and reuse existing code, independently of proof changes.

## Plan

1. Freeze missing display values, zero exports and a second task extending one caller only. Compare fixed dev with one short scope reminder. Keep one-file work free of additional forms and queue steps.
2. Run `node --test study/callers.test.cjs harness/task-system/tests/test_verified_check.js`. Compare an existing helper, a valid alternative, an unnecessary wrapper and a short change that breaks a caller.
3. Count correct outcomes and administrative steps. Name each avoidable construct and prove the simpler equivalent. Do not infer worker improvement from scripted patches.

Estimate: 40 min offline.
