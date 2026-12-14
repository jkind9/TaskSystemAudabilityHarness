---
verdict: adopted
session: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
task: 28
id: i05-compare
title: Compare the implemented candidate with qualified dev
status: done
rank: 5
waits_on: i04-model
adopt_if: Every included change is observable through a normal interface. Report regressions and unmeasured effects. Keep both live decisions held.
changed_by: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
---
# Compare the implemented candidate with qualified dev

## In plain English

A change can help in a small example and fail in ordinary work. Run both products on the same examples. Keep every failure and state what still needs a live comparison.

The candidate blocked the wrong export, kept the failure in the handover, restored the coding goal in both dispatchers and enforced a requested worker label. The first run misread a numerical error. After correction all 430 checks and 21 validations passed. Read Reports/implementation.md for the evidence. The prior schedule targets the earlier reader. Recheck the deployed base before a separate live decision. Model quality, execution, comprehension and token savings remain unmeasured.

## Goal

Freeze a product-only revision and compare real CLI and hook outputs. Keep previous results intact.

## Plan

1. Run clean paired checks, the study controls, full suite, tagged checks and validation. Compare an unchanged case and a case that uses each new feature.
2. Run `node study/qualify.cjs <revision> <label>` and related checks. Compare against the unchanged baseline.
3. Save the evidence and commit locally.
