---
verdict: adopted
session: 8c586c1e-ffd7-4921-bfd5-ca614ebb4d8a
task: 137
id: cand-check
title: Candidate 4: one independent check before closing
status: done
rank: 9
waits_on: screen-lean
adopt_if: Tests pass for a missing, stale and disagreeing check, coding items need no extra step, and rehearsal adds at most one command per item.
changed_by: 8c586c1e-ffd7-4921-bfd5-ca614ebb4d8a
---
# Candidate 4: one independent check before closing

## Goal

Target the measured weakness: our build closed wrong work as adopted or measured.

## Plan

1. For an adopted or measured verdict, finish asks for one check of the main result by a different route, and what it showed. 2. The tool refuses if the named command is absent from the session record or ran before the answer last changed. 3. If the check disagrees, the item can close only as inconclusive or failed. 4. Wording stays general: nothing from DISCERN. 5. Tests for each refusal and for coding items closed with --run, which already have a check. Write docs/harness-investigation/overnight-2026-12-23/cand-check.md.
