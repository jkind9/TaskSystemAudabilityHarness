---
verdict: adopted
session: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
task: 22
id: p23-audit
title: Rehearse the independent comparison without starting clients
status: done
rank: 23
waits_on: p22-combine:adopted
adopt_if: All decoys match the sealed key. Eight unique pairs remain unstarted. Zero label effect, family leakage, lost attempt or unflagged drift. No real launch. A separate evaluator and spend limit are required for live work.
changed_by: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
---
# Rehearse the independent comparison without starting clients

## In plain English

A biased comparison can make either version look better. Ask an independent checker to score identical examples under swapped labels. Keep the final tasks secret until the comparison is approved.

Eight pairs remain unstarted. The clean grader matched both label orders and rejected a broken export and an interrupted delivery. Grader drift and a missing meter were detected. Offline rehearsal only. Unseen tasks, independent evaluation, deployment check, models, actual cost and live permission remain outstanding.

## Goal

Validate a blinded schedule, scoring and cost calculation on substitutes. Keep unseen families sealed.

## Plan

1. Separate controller, implementation and grader. Freeze contracts, product hashes, permissions, builds, effort, score rules and timing. Reserve at least one third of families with new interfaces, data and failure positions. No worker sees the key.
2. Run `node --test study/benchmark.test.cjs study/meter.test.cjs study/grade.test.cjs` on decoys only. Compare dev to itself, exchange labels, check both modes, corrupt the grader, remove a meter, simulate a timeout and test an interrupted delivery.
3. Reproduce a positive and a negative result from clean files. Verify eight matched pairs with counterbalanced order and no hidden overlap. Save the unstarted schedule, separate prices or unknowns, cutoffs and outstanding approvals.

Estimate: 40 min offline.
