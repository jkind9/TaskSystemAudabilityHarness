---
id: "11"
title: Test two blind reviews of one revision
status: done
session: 01a27174-790a-7123-9d0b-62652fc94ee5
item: n12-reviews
files:
  - study/reviews.cjs
  - study/reviews.test.cjs
created: 2026-12-13
---
# Test two blind reviews of one revision

## Goal

Prepare an identical review packet, two isolated simulated replies and an evidence-led reconciliation. Keep dissent, omissions and total cost.

Adopt if: Reject mismatched packets and shared errors. A missing reviewer cannot count as agreement.

## Plan

1. Use ../../docs/harness-investigation/next-stage.md, item n12-reviews. Allow 35 minutes. 2. Work offline here only and add the discriminating control. 3. Check with node --test study/reviews.test.cjs plus the new regression. Record outcome and limits.

## Files

- study/reviews.cjs (+82 -0, 82 lines)
- study/reviews.test.cjs (+46 -0, 46 lines)

## Checked

- `node --test --test-timeout=120000 study/reviews.test.cjs -> exit 0`
- verdict: adopted (adopt if: Reject mismatched packets and shared errors. A missing reviewer cannot count as agreement.); result docs/tasks/checks/11.json sha256 b7daa39245a8; row in docs/tasks/results.jsonl. Commit docs/tasks/checks/11.json with the work: an item that needs this result starts once it is committed
- cost: 1 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: study/reviews.test.cjs::two approvals miss a duplicate insertion on the frozen schema, study/reviews.test.cjs::one dissent is reproduced, two matching false alarms are disproved, study/reviews.test.cjs::simplification needs matching callers and unresolved evidence stays open, study/reviews.test.cjs::no pooling of different prompts, revisions, duplicate identities, leaks or missing replies
- new duplicate blocks: 0
- complexity share (functions over 10): 0.89 (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 115 words
- repo structure, begin → now: code files 412 → 414; lines 56,425 → 56,553; median length 89; 90th percentile length 276; over 400 lines 25; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,757; internal imports 524 → 525; import cycles 3; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/tests/queue-fixture.js (by 25 files)

## Left over

Two scripted replies and reconciliation cost 15 invented units. Tokens and spend unknown. Counterexamples cover three obligations only.
