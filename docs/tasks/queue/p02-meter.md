---
verdict: adopted
session: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
task: 01
id: p02-meter
title: Check token accounting across interruptions
status: done
rank: 2
waits_on: p01-base:adopted
adopt_if: Both complete streams recover exactly 34 requests and 1,678,689 reads in the specified fixture. Duplicates add zero. Every incomplete or ambiguous stream withholds savings.
changed_by: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
---
# Check token accounting across interruptions

## In plain English

A restart can hide some work or count it twice. Replay the same requests with and without a restart. Mark gaps as unknown.

Both synthetic streams recover 34 requests and 1,678,689 cache reads. Using the last counter after reset misses 647,269. Eleven corruptions and an empty stream withhold totals. No real token, cost, allowance or coverage estimate follows from the replay.

## Goal

Test the accounting method on known streams before interpreting shorter output.

## Plan

1. Recreate the overnight example with known event boundaries. Replay continuous and reset counts, duplicates, overlapping roles, a missing final event, absent output and ambiguous cache fields.
2. Run `node --test study/meter.test.cjs harness/task-system/tests/test_usage_totals.js`. Compare against an independent sum by role and request. Keep bytes, elapsed time, fresh input, cache reads, cache writes, output, allowance and charges separate.
3. Reconcile startup, retrieval, retries, tests, failures, reviews, recovery and closure. Include a deliberately wrong last-counter-only estimate. Record coverage by family.

Estimate: 30 min offline.
