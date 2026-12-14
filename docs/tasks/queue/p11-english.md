---
verdict: inconclusive
session: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
task: 10
id: p11-english
title: Check the explanation against the work
status: done
rank: 11
waits_on: p10-proof:result
adopt_if: All truth and preservation controls pass. To keep the reminder, both readers must identify change, reason, limit and safe action in 60 seconds and locate proof in 120 seconds with no lost fact. Pending readers mean unproved benefit.
changed_by: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
---
# Check the explanation against the work

## In plain English

A clear sentence can still hide a failure. Compare the explanation with what actually happened. Check whether a reader can find the limit and decide what to do next.

Both sample handovers disclosed the failed export. The false success control was rejected. Existing explanations survived ordinary and queue handovers. Two independent readers have not timed the samples. No reminder adopted or contact made.

## Goal

Test a short writing reminder on its own while retaining In plain English in both versions.

## Plan

1. Compare reminder on and off. Include a fluent false pass and a correct report of failure. Check the ordinary record, card, claim, correction, brief, resumption, result, final reply and archive independently.
2. Run `node --test study/english.test.cjs harness/task-system/tests/test_plain_english.js`. Check one populated heading directly under each new record title, two to five initial sentences, retained caveats and matching proof.
3. Prepare blinded copies for two readers without chat. Record answers, time and disagreements separately. Do not substitute an automated score for readers or contact anyone as part of this offline test.

Estimate: 30 min offline.
