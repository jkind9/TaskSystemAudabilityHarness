---
verdict: adopted
session: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
task: 21
id: p22-combine
title: Remove each change and keep the smallest useful set
status: done
rank: 22
waits_on: p21-routing:result, p04-logs:result, p05-guide:result, p06-matrix:result, p07-reuse:result, p08-restore:result, p09-callers:result, p10-proof:result, p11-english:result, p12-order:result, p13-handoff:result
adopt_if: All required controls pass with no new failure, skip, weaker proof or lost caveat. Each retained change has a reproducible benefit that vanishes on removal. Product excludes the board, graders, answers and trials.
changed_by: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
---
# Remove each change and keep the smallest useful set

## In plain English

Combining useful changes can hide a regression. Remove one change at a time and repeat its comparison. Leave it out if the benefit stays.

Removing the optional reader restored 4,556 bytes from 320 in both orders with the same proof. Both versions passed 417 checks and 21 validations. All 37 study checks passed. Keep the one-file version for comparison only. Worker use and model tokens are unknown.

## Goal

Freeze one minimal product for fixed-model comparisons after independent controls, keeping optional policies separate.

## Plan

1. Audit all individual reports and commits. Exclude rejected, inconclusive or dependent changes whose requirements failed. Include only separately supported improvements. Keep model, effort, routing and reviews fixed.
2. Run `node --test study/combine.test.cjs` and the full maintenance checks on fixed dev, the proposed set and each version missing one component. Exchange labels. Repeat both caller cases, both queue cases and every previous failure.
3. Rebuild from named commits, run `git diff --check` and verify the product-only tree from a clean copy. Record component costs and interactions. Keep fixed dev if no set qualifies.

Estimate: 60 min offline.
