---
id: "137"
title: Candidate 4: one independent check before closing
usage_receipt: 69521b188f25cce1930b8eb5d1430331d239c1cc852cc716e9a94f0844d78953
status: done
session: 8c586c1e-ffd7-4921-bfd5-ca614ebb4d8a
item: cand-check
files:
  - private/candidate-overnight/harness/**
  - docs/harness-investigation/overnight-2026-12-23/cand-check.md
  - tools/discern/worker.cjs
  - tools/discern/audit.cjs
  - tools/discern/tests/audit.test.cjs
  - tools/discern/README.md
created: 2026-12-23
---
# Candidate 4: one independent check before closing

## Goal

Target the measured weakness: our build closed wrong work as adopted or measured.

Adopt if: Tests pass for a missing, stale and disagreeing check, coding items need no extra step, and rehearsal adds at most one command per item.

## Plan

1. For an adopted or measured verdict, finish asks for one check of the main result by a different route, and what it showed. 2. The tool refuses if the named command is absent from the session record or ran before the answer last changed. 3. If the check disagrees, the item can close only as inconclusive or failed. 4. Wording stays general: nothing from DISCERN. 5. Tests for each refusal and for coding items closed with --run, which already have a check. Write docs/harness-investigation/overnight-2026-12-23/cand-check.md.

## Files

- docs/harness-investigation/overnight-2026-12-23/cand-check.md (+23 -0, 23 lines)
- tools/discern/audit.cjs (+1 -1, 109 lines)
- tools/discern/tests/audit.test.cjs (+14 -0, 83 lines)
- tools/discern/worker.cjs (+4 -2, 343 lines)

## Checked

- `node --test tests/test_second_check.js -> 5 of 5 pass; full suite -> 432 pass, 0 fail, 2 skipped; run.cjs check codex and claude ea8da9a -> queue of three completed`
- verdict: adopted (adopt if: Tests pass for a missing, stale and disagreeing check, coding items need no extra step, and rehearsal adds at most one command per item.); result docs/harness-investigation/overnight-2026-12-23/cand-check.md sha256 b25f9d97d526; row in task_list/results.jsonl. Commit docs/harness-investigation/overnight-2026-12-23/cand-check.md with the work: an item that needs this result starts once it is committed
- cost: 7 min from begin to finish; Claude tokens priced as 406,975 input tokens (input ×1: 10; cache write ×1.25: 0, ×2: 21,360; cache read ×0.1: 2,803,201; output ×5: 16,785); 1 session
- tests the diff adds: tools/discern/tests/audit.test.cjs::a check finish ran itself counts, and one declared impossible does not
- new duplicate blocks: 0
- complexity share (functions over 10): 0.41 (was 0.41)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 380 words
- repo structure, begin → now: code files 545; lines 71,978 → 71,994; median length 96; 90th percentile length 255; over 400 lines 27; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,893; internal imports 924; import cycles 7; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

Live effect on wrong answers is measured in screen-full.
