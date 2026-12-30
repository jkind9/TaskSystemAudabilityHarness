---
verdict: adopted
session: 01a2c6b4-bb20-7d43-b72f-a598427977eb
task: 230
id: board-integrity
title: Prove that claims and summaries survive interruptions
status: done
rank: 4
waits_on: current-dev:adopted,codex-lead-bug
adopt_if: No work disappears or changes owner. A stale summary is detected and rebuilt. Refused writes leave an actionable reason.
changed_by: 01a2c691-4ef9-7743-9f94-37168a6b7476
---
# Prove that claims and summaries survive interruptions

## Goal

Reproduce stale indexes and permission failures on a disposable board.

## Plan

1. Run node tools/redesign/4-long-work/check.cjs private/redesign-build. 2. Interrupt a refresh, deny Git metadata writes and finish two unrelated tasks. Compare queue status --full, the README, SESSION.md, claims and files before and after recovery. 3. Add regression tests and verify the scoped correction in isolation.
