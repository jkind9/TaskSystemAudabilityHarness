---
id: p01-base
title: Verify the deployed base and swap two identical copies
status: queued
rank: 1
waits_on: owner: approve offline work on verified deployed dev after r09 and r10
adopt_if: Both verified trees and all required outcomes agree before and after swapping. Zero unexplained differences, shared writable paths or unresolved release checks.
changed_by: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
---
# Verify the deployed base and swap two identical copies

## In plain English

People need to know which version they are comparing. Check the release and repeat the same tasks on two copies with their names swapped. Stop if changing a name changes the result.

## Goal

Pin the deployed fixed dev revision, client settings and independent controls before making a change.

## Plan

1. Follow the release checks on SESSION.md. Compare r09 and r10 to the live Git references and release ledger again. In the new clone run `git rev-parse HEAD HEAD:harness`, `git status --short -uall`, `git remote` and `node -p "require('./harness/task-system/locate.js').locate().taskRoot"`.
2. Before exposing any answers, freeze task contracts, tools, limits and input hashes. Reserve at least a third of families outside development. Keep the grader private. Record effective instructions, hooks, permissions, versions, model and effort or mark them unobserved.
3. Use disposable homes and copies A and B. Run `node --test harness/task-system/tests/test_fast_scenarios.js harness/task-system/tests/test_board_context.js` and the full checks on both. Swap labels, repeat and compare outcomes, omissions and effective settings.

Estimate: 25 min offline.
