---
verdict: not-adopted
session: 8c586c1e-ffd7-4921-bfd5-ca614ebb4d8a
task: 140
id: cand-structure
title: Candidate 7: simpler structure
status: done
rank: 12
waits_on: cand-english
adopt_if: Task-system production lines are no higher than at 167ecf8 with the new features in, complexity share and import cycles do not rise, and the full suite and rehearsal output are unchanged.
changed_by: 8c586c1e-ffd7-4921-bfd5-ca614ebb4d8a
---
# Candidate 7: simpler structure

## Goal

Pay for the new features by removing code, so the harness does not grow. No model use.

## Plan

1. Measure task-system lines, functions over complexity 10, repeated blocks and import cycles at 167ecf8 and now. 2. Merge duplicates, remove unused code and break import cycles, one change at a time with the full suite after each. 3. No change in behaviour: replay the rehearsals and compare output. Write docs/harness-investigation/overnight-2026-12-23/cand-structure.md.
