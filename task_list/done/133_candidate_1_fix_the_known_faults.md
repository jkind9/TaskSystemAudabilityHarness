---
id: "133"
title: Candidate 1: fix the known faults
usage_receipt: 41a94f81018421dd10937817e4fefa8a88e217a6d5a83c7dc1070fd8e608c780
status: done
session: 8c586c1e-ffd7-4921-bfd5-ca614ebb4d8a
item: cand-repairs
files:
  - private/candidate-overnight/harness/**
  - docs/harness-investigation/overnight-2026-12-23/cand-repairs.md
created: 2026-12-22
---
# Candidate 1: fix the known faults

## Goal

Start the candidate from a build without the logged faults. No model use.

Adopt if: All eight tests fail before and pass after, and the full suite passes.

## Plan

1. git clone private/release-120 private/candidate-overnight; branch overnight at 167ecf8. 2. One failing test each, then the fix: finished items vanish at a new session; an owner question left by a finished item is not shown; a comma in an owner wait is refused; queue note replaces text silently; a claimed item cannot go back; finish names Git-ignored files without a warning; a refused claim does not say how to join. 3. Find why test_harness_invariants 10a fails and fix the test or the code. 4. Run the full suite in four parts. Write docs/harness-investigation/overnight-2026-12-23/cand-repairs.md.

## Files

- docs/harness-investigation/overnight-2026-12-23/cand-repairs.md (+20 -0, 20 lines)

## Checked

- `node --test tests/test_overnight_repairs.js before the fixes -> 7 of 7 fail; after -> 7 of 7 pass; full suite in four parts -> 420 pass, 0 fail, 2 skipped`
- verdict: adopted (adopt if: All eight tests fail before and pass after, and the full suite passes.); result docs/harness-investigation/overnight-2026-12-23/cand-repairs.md sha256 d9d107b056df; row in task_list/results.jsonl. Commit docs/harness-investigation/overnight-2026-12-23/cand-repairs.md with the work: an item that needs this result starts once it is committed
- cost: 4 min from begin to finish; Claude tokens priced as 736,400 input tokens (input ×1: 22; cache write ×1.25: 0, ×2: 89,756; cache read ×0.1: 4,756,259; output ×5: 16,248); 1 session
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 278 words
- repo structure, begin → now: code files 545; lines 71,978; median length 96; 90th percentile length 255; over 400 lines 27; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,893; internal imports 924; import cycles 7; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

Questions are recognised by a question mark only.
