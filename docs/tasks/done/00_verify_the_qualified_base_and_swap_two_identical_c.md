---
id: "00"
title: Verify the qualified base and swap two identical copies
status: done
session: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
item: p01-base
files:
  - Reports/p01.md
  - study/contracts.md
  - study/qualify.cjs
  - study/qualify.test.cjs
  - kept-data/qualified-120/**
  - kept-data/MANIFEST.md
  - docs/tasks/queue/**
  - docs/tasks/SESSION.md
created: 2026-12-14
---
# Verify the qualified base and swap two identical copies

## In plain English

People need to know which version they are comparing. Check the release and repeat the same tasks on two copies with their names swapped. Stop if changing a name changes the result.

All four copies agreed under exchanged labels. Each passed 415 checks plus both separate history tests and 21 validations. Native hosts and the deployed installation are still unverified.

## Goal

Pin the qualified pre-deployment revision, client settings and independent controls before making a change.

Adopt if: Both verified trees and all required outcomes agree before and after swapping. Zero unexplained differences, shared writable paths or unresolved release checks.

## Plan

1. Check r08, the product reference, its dev parent and the release ledger. Keep deployment on hold. Require installed equivalence before live trials. In the new clone run `git rev-parse HEAD HEAD:harness`, `git status --short -uall`, `git remote` and `node -p "require('./harness/task-system/locate.js').locate().taskRoot"`.
2. Before exposing any answers, freeze task contracts, tools, limits and input hashes. Reserve at least a third of families outside development. Keep the grader private. Record effective instructions, hooks, permissions, versions, model and effort or mark them unobserved.
3. Use disposable homes and copies A and B. Run `node --test harness/task-system/tests/test_fast_scenarios.js harness/task-system/tests/test_board_context.js` and the full checks on both. Swap labels, repeat and compare outcomes, omissions and effective settings.

Estimate: 25 min offline.

## Files

- Reports/p01.md (+24 -0, 24 lines)
- kept-data/MANIFEST.md (+4 -0, 26 lines)
- kept-data/qualified-120/A1.json (+30 -0, 30 lines)
- kept-data/qualified-120/A2.json (+30 -0, 30 lines)
- kept-data/qualified-120/B1.json (+30 -0, 30 lines)
- kept-data/qualified-120/B2.json (+30 -0, 30 lines)
- study/contracts.md (+20 -0, 20 lines)
- study/qualify.cjs (+82 -0, 82 lines)
- study/qualify.test.cjs (+35 -0, 35 lines)

## Checked

- `node study/qualify.cjs 88db08d860fbde9c946de42a47d8099229121fcf with A1 B1 B2 A2 and node --test study/qualify.test.cjs -> 4 matching runs, 417 passed in each including tagged checks, 2 audit tests passed`
- verdict: adopted (adopt if: Both verified trees and all required outcomes agree before and after swapping. Zero unexplained differences, shared writable paths or unresolved release checks.); result Reports/p01.md sha256 e49b52341286; row in docs/tasks/results.jsonl. Commit Reports/p01.md with the work: an item that needs this result starts once it is committed
- cost: 6 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: study/qualify.test.cjs::both label orders agree with the named release tests and their separate history checks, study/qualify.test.cjs::case identity ignores time but preserves changed outcomes and omissions
- new duplicate blocks: 0
- complexity share (functions over 10): 0 (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 761 words
- repo structure, begin → now: code files 403 → 405; lines 56,212 → 56,329; median length 92; 90th percentile length 282; over 400 lines 25; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,757; internal imports 522 → 523; import cycles 3; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/lean-board.js (by 24 files)

## Left over

Native hosts and the deployed installation are still unverified.
