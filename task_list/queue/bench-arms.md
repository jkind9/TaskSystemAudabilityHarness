---
verdict: adopted
session: 8c586c1e-ffd7-4921-bfd5-ca614ebb4d8a
task: 129
id: bench-arms
title: Bench: compare three set-ups in one long run, under a token cap
status: done
rank: 1
waits_on: 
adopt_if: All tests pass, a dry run lists 288 runs for three arms, and regenerating the saved two-arm reports gives the same numbers.
changed_by: 8c586c1e-ffd7-4921-bfd5-ca614ebb4d8a
---
# Bench: compare three set-ups in one long run, under a token cap

## Goal

Put plain Luna, fixed dev and the candidate side by side in one long run, so the final result needs no second campaign. No model use.

## Plan

1. Start a temporary keep-awake process (SetThreadExecutionState); change no power setting. 2. Let run.cjs long take --arms with three names, keep the old/new form, and add --cap <million tokens> that starts no new run once reached and resumes cleanly. 3. Add private/candidate-overnight to the build list. 4. Tests for three arms, the cap and resume. 5. node --test tools/discern/tests/*.test.cjs; run.cjs check codex. Write docs/harness-investigation/overnight-2026-12-23/bench-arms.md.
