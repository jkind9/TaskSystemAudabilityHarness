---
verdict: adopted
session: 01a2c6b4-bb20-7d43-b72f-a598427977eb
task: 235
id: core-parity
title: Check and repair regressions against current development
status: done
rank: 5
waits_on: current-dev:adopted,board-integrity:adopted
adopt_if: All retained fixes pass on a named revision. The report accounts for skipped tests, unchanged large files and unrelated edits.
changed_by: 01a2c691-4ef9-7743-9f94-37168a6b7476
---
# Check and repair regressions against current development

## Goal

Retain practical fixes needed by real projects before freezing the core.

## Plan

1. Replay current-dev cases in disposable copies on both versions. 2. Fix demonstrated regressions one at a time under the build rules. 3. Run node tools/redesign/run-harness-tests.cjs private/redesign-build and the final comparison in PROJECT_PLAN.md. Record before and after evidence.
