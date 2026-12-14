---
verdict: adopted
session: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
task: 19
id: p20-allowance
title: Reserve shared allowances once and recover them safely
status: done
rank: 20
waits_on: p19-eligibility:adopted
adopt_if: Zero double spending, partial reservations, negative balances or invented tokens. All invalid readings hold. Every completed attempt reconciles once, including retries and restarts.
changed_by: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
---
# Reserve shared allowances once and recover them safely

## In plain English

Two workers can appear to have separate budgets while sharing one account. Reserve enough for the whole job, including review. Interrupt the process and check that it charges only once.

One shared account reserved both windows together. A second oversized request waited. Retrying settlement charged once. Stale, future and conflicting readings held. A serial snapshot replay covers restarts. Durable multi-writer accounting and real allowances remain untested.

## Goal

Test allowance accounting in simulation without reading credentials, balances or real provider data.

## Plan

1. Model shared accounts, concurrent arrivals, short and weekly windows, reviews and handovers. Compare independent subtraction with an all-or-nothing reservation across every required window.
2. Run `node --test study/allowance.test.cjs`. Replay missing, future, inconsistent and stale snapshots. Expire at the earlier of five minutes or first reset. Check immediately before and at both boundaries.
3. Interrupt before and after reservation and settlement. Retry settlement, release unused capacity and compare with a separate ledger. Keep percentages in their own units.

Estimate: 40 min offline.
