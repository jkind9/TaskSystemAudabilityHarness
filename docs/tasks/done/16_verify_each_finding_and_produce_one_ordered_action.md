---
id: "16"
title: Verify each finding and produce one ordered action list
status: done
session: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
item: p17-actions
files:
  - study/actions.cjs
  - study/actions.test.cjs
  - study/review-packet.cjs
  - study/review-packet.test.cjs
  - study/choice.cjs
  - study/callers.cjs
  - Reports/actions.md
created: 2026-12-14
---
# Verify each finding and produce one ordered action list

## In plain English

Two reviewers can agree and both be wrong. Check each claim on the version they reviewed and run a separate test for errors both missed. Show the evidence and disagreements beside each action.

An independent insert found a defect neither reviewer reported. A caller test settled their disagreement. Two unsupported citations remain open and two false alarms were disproved. Synthetic examples only. The ordered list is in Reports/actions.md. No actual reviewer or change was commissioned.

## Goal

Compare merging by agreement with evidence-based reconciliation on the frozen delivery.

Adopt if: Both real fixture defects surface. Zero unsupported blockers. Every unresolved claim stays visibly open. Every action has a source, owner and completion check. No majority vote or stale finding decides acceptance.

## Plan

1. Verify citations and rerun material counterexamples independently. Include a duplicate email both missed, disputed zero export, two false alarms, a removable wrapper, a wrong line and unavailable evidence.
2. Run `node --test study/actions.test.cjs study/review-packet.test.cjs`. Group by requirement and failing behavior. Order confirmed blockers, required fixes, unresolved checks and optional simplifications. Retain both sources and disproofs.
3. Require severity, role, supporting locations, expected and actual outcome, dissent, uncertainty, specific recheck and total cost. Change the delivery and invalidate affected findings. Compare with the sealed key.

Estimate: 50 min offline.

## Files

- Reports/actions.md (+19 -0, 19 lines)
- study/actions.cjs (+34 -0, 34 lines)
- study/actions.test.cjs (+66 -0, 66 lines)

## Checked

- `node --test --test-concurrency=2 --test-reporter=spec study/actions.test.cjs study/review-packet.test.cjs -> exit 0`
- verdict: adopted (adopt if: Both real fixture defects surface. Zero unsupported blockers. Every unresolved claim stays visibly open. Every action has a source, owner and completion check. No majority vote or stale finding decides acceptance.); result docs/tasks/checks/16.json sha256 4bfc84309e85; row in docs/tasks/results.jsonl. Commit docs/tasks/checks/16.json with the work: an item that needs this result starts once it is committed
- cost: 1 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: study/actions.test.cjs::executable evidence decides the action list even when both reviewers agree
- new duplicate blocks: 0
- complexity share (functions over 10): 0.86 (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 1 in 348 words: same-opening "the"
- repo structure, begin → now: code files 429 → 431; lines 57,236 → 57,336; median length 89; 90th percentile length 275 → 271; over 400 lines 25; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,775; internal imports 544 → 548; import cycles 3; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/tests/queue-fixture.js (by 28 files)

## Left over

Synthetic examples only. The ordered list is in Reports/actions.md. No actual reviewer or change was commissioned.
