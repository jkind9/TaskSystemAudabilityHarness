---
id: "17"
title: Measure what a second review adds
status: done
session: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
item: p18-value
files:
  - study/review-value.test.cjs
  - Reports/p18.txt
created: 2026-12-14
---
# Measure what a second review adds

## In plain English

A second review takes time. Compare it with a better test using the same budget. Keep it only where it finds a material problem the other choices miss.

The stronger check and two scripted reviews each caught three material defects at 90 units. The pair also produced one false block. Risk-based review tied the stronger check on catches at 51 units. The original expectation missed the ordinary CSV catch. No incremental defect over stronger checks. Costs and replies are simulated.

## Goal

Decide which review policies merit later independent trials without treating scripted reviewers as real ones.

Adopt if: All six arms count the same cases and costs correctly. Only propose a risk class with at least one extra confirmed material catch over the strongest equal-budget control and no extra false blocks, weaker proof or excess delay.

## Plan

1. Freeze risk classes, materiality and matched time and cost limits. Compare checks alone, X alone, Y alone, both, risk-based review and a stronger executable check on identical unseen development examples.
2. Run `node --test study/review-value.test.cjs`. Count additional verified defects by severity, misses, false blocks, unsupported claims, unresolved cases, rework and delay. Charge preparation, both reviews, retries and reconciliation.
3. Verify paired denominators and omitted evidence against the key. Mark real value unknown until independent trials. Never enable additional reviewers from synthetic outcomes.

Estimate: 30 min offline.

## Files

- Reports/p18.txt (+16 -0, 16 lines)
- study/review-value.test.cjs (+51 -0, 51 lines)

## Checked

- `node --test study/review-value.test.cjs -> all checks passed with stable input hashes. See Reports/p18.txt for named results.`
- verdict: measured (adopt if: All six arms count the same cases and costs correctly. Only propose a risk class with at least one extra confirmed material catch over the strongest equal-budget control and no extra false blocks, weaker proof or excess delay.); result Reports/p18.txt sha256 57ee45b135b9; row in docs/tasks/results.jsonl. Commit Reports/p18.txt with the work: an item that needs this result starts once it is committed
- cost: 1 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: study/review-value.test.cjs::six policies share a denominator, uncertainty and a 15-unit ceiling per case
- new duplicate blocks: 0
- complexity share (functions over 10): 1 (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 285 words
- repo structure, begin → now: code files 431 → 432; lines 57,336 → 57,387; median length 89; 90th percentile length 271; over 400 lines 25; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,775; internal imports 548; import cycles 3; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/tests/queue-fixture.js (by 28 files)

## Left over

The original expectation missed the ordinary CSV catch. No incremental defect over stronger checks. Costs and replies are simulated.
