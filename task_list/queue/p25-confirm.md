---
id: p25-confirm
title: Confirm quality and token costs on unseen work
status: queued
rank: 25
waits_on: p24-screen:adopted, owner: separately approve a powered confirmation design and hard spend cap
adopt_if: Every client and mode meets all quality, comprehension, cost and meter thresholds. No new critical failure. No pooling away a loss. Require independent reproduction and report the scope of any unsupported claim.
changed_by: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
---
# Confirm quality and token costs on unseen work

## In plain English

A shorter result is worthless if it leaves out a check. Compare complete deliveries on unseen tasks and include the cost of failed attempts. Report each client and type of work separately.

## Goal

Decide whether evidence supports a replacement. No promotion, live routing or deployment follows automatically.

## Plan

1. Before independent access, use `node --test study/power.test.cjs` with separate pilot disagreement and clustering. Start planning at 12 independent families per client and mode, three repeats per arm. Rebudget an underpowered design before launch.
2. Only under separate approval run the locked protocol. Preserve every attempt. Two blinded readers check the facts, simplicity, In plain English and proof without chat. Resolve material disputes and preserve disagreement.
3. Run `node --test study/confirm.test.cjs`. Apply every quality and efficiency threshold in SESSION.md using 10,000 paired family resamples with repeats together. Reproduce calculations independently from committed observations. Report unknowns and recommend keeping dev if any required conclusion is unresolved.

Estimate: 288 attempts initially or 1,440 worker-minutes at five minutes each before assessment. Price unknown.
