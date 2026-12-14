---
id: p24-screen
title: Screen one frozen version against fixed dev
status: queued
rank: 24
waits_on: p23-audit:adopted, owner: separately authorize the live screen with models and a hard spend cap, owner: verify deployed dev matches the frozen base or repeat affected experiments
adopt_if: All eight pairs are interpretable with no lost essential outcome, delivery, caveat or supported claim. At least one prespecified gain and no veto. Passing permits only a request for confirmation.
changed_by: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
---
# Screen one frozen version against fixed dev

## In plain English

A small comparison can expose a reason to stop. Give both versions the same work and keep every failure. This first round cannot prove a general improvement.

## Goal

Future live screen only. Require separate authority for clients, exact model versions, spend ceiling, data and independent assessment.

## Plan

1. After separate authorization, use `git rev-parse HEAD HEAD:harness` in each approved copy and `node --test study/benchmark.test.cjs` on the locked schedule. Verify the approved runner command and receipts before any launch. Do not invent a command or a price.
2. Use two ordinary variants and two queue variants per client for Codex and Claude. Run dev and one frozen alternative serially in alternating order, five minutes per attempt, no automatic retries. Stop on safety, budget or recording failure.
3. Have the independent evaluator run `node --test study/screen.test.cjs` on the sealed returns. Report paired wins, ties and losses, all attempted, unstarted, invalid, interrupted and missing cases, omissions and cost. Keep routing and extra reviews off.

Estimate: 16 attempts up to 80 worker-minutes plus up to 120 controller minutes before grading. Price unknown.
