---
verdict: not-adopted
session: 8c586c1e-ffd7-4921-bfd5-ca614ebb4d8a
task: 142
id: screen-coding
title: Screen: code quality on public coding tasks
status: done
rank: 14
waits_on: screen-full,bench-coding
adopt_if: Checks passed are no more than 5 points below fixed dev, regressions do not rise, complexity share and duplicate lines do not rise, and tokens are lower.
changed_by: 8c586c1e-ffd7-4921-bfd5-ca614ebb4d8a
---
# Screen: code quality on public coding tasks

## Goal

Check that the chosen candidate writes code at least as well. About 15 million tokens and 60 minutes on Luna.

## Plan

1. Three set-ups (stock, 167ecf8, chosen build), four problems, two checkpoints each in one session. 2. Grade with the official grader once all workers have stopped, to save memory. 3. Report checks passed, regressions at checkpoint 2, complexity share, duplicate lines, lines added and tokens. Write docs/harness-investigation/overnight-2026-12-23/screen-coding.md.
