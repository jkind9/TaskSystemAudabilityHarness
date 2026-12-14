---
id: "19"
title: Reserve shared allowances once and recover them safely
status: done
session: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
item: p20-allowance
files:
  - study/allowance.cjs
  - study/allowance.test.cjs
created: 2026-12-14
---
# Reserve shared allowances once and recover them safely

## In plain English

Two workers can appear to have separate budgets while sharing one account. Reserve enough for the whole job, including review. Interrupt the process and check that it charges only once.

One shared account reserved both windows together. A second oversized request waited. Retrying settlement charged once. Stale, future and conflicting readings held. A serial snapshot replay covers restarts. Durable multi-writer accounting and real allowances remain untested.

## Goal

Test allowance accounting in simulation without reading credentials, balances or real provider data.

Adopt if: Zero double spending, partial reservations, negative balances or invented tokens. All invalid readings hold. Every completed attempt reconciles once, including retries and restarts.

## Plan

1. Model shared accounts, concurrent arrivals, short and weekly windows, reviews and handovers. Compare independent subtraction with an all-or-nothing reservation across every required window.
2. Run `node --test study/allowance.test.cjs`. Replay missing, future, inconsistent and stale snapshots. Expire at the earlier of five minutes or first reset. Check immediately before and at both boundaries.
3. Interrupt before and after reservation and settlement. Retry settlement, release unused capacity and compare with a separate ledger. Keep percentages in their own units.

Estimate: 40 min offline.

## Files

- study/allowance.cjs (+46 -0, 46 lines)
- study/allowance.test.cjs (+38 -0, 38 lines)

## Checked

- `node --test --test-concurrency=2 --test-reporter=spec study/allowance.test.cjs -> exit 0`
- verdict: adopted (adopt if: Zero double spending, partial reservations, negative balances or invented tokens. All invalid readings hold. Every completed attempt reconciles once, including retries and restarts.); result docs/tasks/checks/19.json sha256 4d30bebca710; row in docs/tasks/results.jsonl. Commit docs/tasks/checks/19.json with the work: an item that needs this result starts once it is committed
- cost: 1 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: study/allowance.test.cjs::aliases share both windows, a failed reservation changes neither and settlement survives retries, study/allowance.test.cjs::readings expire at five minutes or the first reset and conflicting copies never add room
- new duplicate blocks: 0
- complexity share (functions over 10): 0.43 (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 183 words
- repo structure, begin → now: code files 434 → 436; lines 57,452 → 57,536; median length 88; 90th percentile length 271; over 400 lines 25; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,775; internal imports 550 → 551; import cycles 3; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/tests/queue-fixture.js (by 28 files)

## Left over

A serial snapshot replay covers restarts. Durable multi-writer accounting and real allowances remain untested.
