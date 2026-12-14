---
verdict: measured
session: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
task: 17
id: p18-value
title: Measure what a second review adds
status: done
rank: 18
waits_on: p17-actions:adopted
adopt_if: All six arms count the same cases and costs correctly. Only propose a risk class with at least one extra confirmed material catch over the strongest equal-budget control and no extra false blocks, weaker proof or excess delay.
changed_by: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
---
# Measure what a second review adds

## In plain English

A second review takes time. Compare it with a better test using the same budget. Keep it only where it finds a material problem the other choices miss.

The stronger check and two scripted reviews each caught three material defects at 90 units. The pair also produced one false block. Risk-based review tied the stronger check on catches at 51 units. The original expectation missed the ordinary CSV catch. No incremental defect over stronger checks. Costs and replies are simulated.

## Goal

Decide which review policies merit later independent trials without treating scripted reviewers as real ones.

## Plan

1. Freeze risk classes, materiality and matched time and cost limits. Compare checks alone, X alone, Y alone, both, risk-based review and a stronger executable check on identical unseen development examples.
2. Run `node --test study/review-value.test.cjs`. Count additional verified defects by severity, misses, false blocks, unsupported claims, unresolved cases, rework and delay. Charge preparation, both reviews, retries and reconciliation.
3. Verify paired denominators and omitted evidence against the key. Mark real value unknown until independent trials. Never enable additional reviewers from synthetic outcomes.

Estimate: 30 min offline.
