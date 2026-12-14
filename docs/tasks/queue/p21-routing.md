---
verdict: measured
session: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
task: 20
id: p21-routing
title: Compare automatic choices with the fixed default
status: done
rank: 21
waits_on: p20-allowance:adopted
adopt_if: A policy must deliver more verified work than the fixed default at equal budget, without quality loss, higher cost per success, limit violations or pin changes. Simulation can only nominate a policy. Manual remains the default.
changed_by: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
---
# Compare automatic choices with the fixed default

## In plain English

A different choice is useful only if it finishes more equally good work within the limits. Replay the same arrivals under each policy. Keep manual control when the evidence is weak.

On three synthetic arrivals the fixed default completed one job, qualified and allowance policies two, and comparable price three. All respected the pin. Invented availability, timing, capability and prices. This nominates a policy for later tests only. Manual stays the default.

## Goal

Compare capability, price and remaining allowance on a fixed product with identical arrivals and disabled dispatch.

## Plan

1. Freeze arrivals, role-specific success evidence, deadlines, budgets and an independent set of replay cases. Compare fixed default, qualified alternatives, lowest comparable cost and remaining allowance with identical constraints.
2. Run `node --test study/routing.test.cjs study/eligibility.test.cjs study/allowance.test.cjs`. Test pins, ties, unapproved providers, stale balances, simultaneous reservations, interrupted work and no eligible model.
3. Compare verified completions before deadline, quality, evidence, misses, total cost per success and headroom. Preserve every decision. Require a later independent matched trial and explicit permission before activation.

Estimate: 35 min offline.
