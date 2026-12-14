---
id: "21"
title: Remove each change and keep the smallest useful set
status: done
session: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
item: p22-combine
files:
  - study/combine.test.cjs
  - study/qualify.cjs
  - study/contracts.md
  - study/qualify.test.cjs
  - study/layout.test.cjs
  - study/guide.cjs
  - study/logs.test.cjs
  - study/callers.test.cjs
  - study/order.test.cjs
  - study/handoff.test.cjs
  - harness/task-system/check-output.js
  - Reports/p22.md
  - Reports/p22-tests.txt
  - study/*.cjs
  - study/key.json
  - study/reader-a.md
  - study/reader-b.md
  - Reports/p22-base.txt
  - Reports/p22-trial.txt
created: 2026-12-14
---
# Remove each change and keep the smallest useful set

## In plain English

Combining useful changes can hide a regression. Remove one change at a time and repeat its comparison. Leave it out if the benefit stays.

Removing the optional reader restored 4,556 bytes from 320 in both orders with the same proof. Both versions passed 417 checks and 21 validations. All 37 study checks passed. Keep the one-file version for comparison only. Worker use and model tokens are unknown.

## Goal

Freeze one minimal product for fixed-model comparisons after independent controls, keeping optional policies separate.

Adopt if: All required controls pass with no new failure, skip, weaker proof or lost caveat. Each retained change has a reproducible benefit that vanishes on removal. Product excludes the board, graders, answers and trials.

## Plan

1. Audit all individual reports and commits. Exclude rejected, inconclusive or dependent changes whose requirements failed. Include only separately supported improvements. Keep model, effort, routing and reviews fixed.
2. Run `node --test study/combine.test.cjs` and the full maintenance checks on fixed dev, the proposed set and each version missing one component. Exchange labels. Repeat both caller cases, both queue cases and every previous failure.
3. Rebuild from named commits, run `git diff --check` and verify the product-only tree from a clean copy. Record component costs and interactions. Keep fixed dev if no set qualifies.

Estimate: 60 min offline.

## Files

- Reports/p22-base.txt (+696 -0, 696 lines)
- Reports/p22-tests.txt (+426 -0, 426 lines)
- Reports/p22-trial.txt (+696 -0, 696 lines)
- Reports/p22.md (+33 -0, 33 lines)
- study/combine.test.cjs (+51 -0, 51 lines)

## Checked

- `node study/qualify.cjs on 88db08d and bea0339, node --test on all 22 study files and git diff --check -> both passed 415 plus 2 history checks and 21 validations, 37 study checks passed, clean product diff`
- verdict: adopted (adopt if: All required controls pass with no new failure, skip, weaker proof or lost caveat. Each retained change has a reproducible benefit that vanishes on removal. Product excludes the board, graders, answers and trials.); result Reports/p22.md sha256 4d14ad5e8639; row in docs/tasks/results.jsonl. Commit Reports/p22.md with the work: an item that needs this result starts once it is committed
- cost: 5 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: study/combine.test.cjs::removing the only product change restores the qualified control in both label orders
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 16117 words
- repo structure, begin → now: code files 438 → 439; lines 57,620 → 57,671; median length 88; 90th percentile length 271; over 400 lines 25; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,775; internal imports 555; import cycles 3; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/tests/queue-fixture.js (by 28 files)

## Left over

Keep the one-file version for comparison only. Worker use and model tokens are unknown.
