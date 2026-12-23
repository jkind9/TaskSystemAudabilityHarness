---
verdict: adopted
session: 8c586c1e-ffd7-4921-bfd5-ca614ebb4d8a
task: 133
id: cand-repairs
title: Candidate 1: fix the known faults
status: done
rank: 5
waits_on: bench-arms
adopt_if: All eight tests fail before and pass after, and the full suite passes.
changed_by: 8c586c1e-ffd7-4921-bfd5-ca614ebb4d8a
---
# Candidate 1: fix the known faults

## Goal

Start the candidate from a build without the logged faults. No model use.

## Plan

1. git clone private/release-120 private/candidate-overnight; branch overnight at 167ecf8. 2. One failing test each, then the fix: finished items vanish at a new session; an owner question left by a finished item is not shown; a comma in an owner wait is refused; queue note replaces text silently; a claimed item cannot go back; finish names Git-ignored files without a warning; a refused claim does not say how to join. 3. Find why test_harness_invariants 10a fails and fix the test or the code. 4. Run the full suite in four parts. Write docs/harness-investigation/overnight-2026-12-23/cand-repairs.md.
