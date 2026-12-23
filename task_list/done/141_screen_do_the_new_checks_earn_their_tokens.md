---
id: "141"
title: Screen: do the new checks earn their tokens?
usage_receipt: 6fd8390c0225bf3824d5ba5665781bd8e93a3273f5a52297c49974e3230b1e76
status: done
session: 8c586c1e-ffd7-4921-bfd5-ca614ebb4d8a
item: screen-full
files:
  - private/candidate-overnight/harness/**
  - docs/harness-investigation/overnight-2026-12-23/screen-full.md
created: 2026-12-23
---
# Screen: do the new checks earn their tokens?

## Goal

Compare the lean and full candidates live. About 17 million tokens and 35 minutes on Luna.

Adopt if: Choose the full build if false successes fall by at least 3 of 18 against lean and its tokens per item stay at or below fixed dev. Otherwise choose the lean build.

## Plan

1. Commit the full build in the clone. 2. run.cjs check codex <full>. 3. run.cjs queue --client codex --passes 2 --name night-full --arms <lean>,<full>,167ecf8. 4. Audit and reader scores. 5. Choose one build for the final run by the bar, and record the choice before that run starts. Write docs/harness-investigation/overnight-2026-12-23/screen-full.md.

## Files

- docs/harness-investigation/overnight-2026-12-23/screen-full.md (+35 -0, 35 lines)

## Checked

- `node tools/discern/run.cjs queue --name night-full, audit.cjs, reader.cjs -> 54 of 54 items finished; false successes lean 5, full 8, fixed dev 6 of 18; tokens 11.2, 13.9, 13.9 million`
- verdict: not-adopted (adopt if: Choose the full build if false successes fall by at least 3 of 18 against lean and its tokens per item stay at or below fixed dev. Otherwise choose the lean build.); result docs/harness-investigation/overnight-2026-12-23/screen-full.md sha256 40e2d9edeb58; row in task_list/results.jsonl. Commit docs/harness-investigation/overnight-2026-12-23/screen-full.md with the work: an item that needs this result starts once it is committed
- cost: 61 min from begin to finish; Claude tokens priced as 227,047 input tokens (input ×1: 10; cache write ×1.25: 0, ×2: 39,782; cache read ×0.1: 1,312,883; output ×5: 3,237); 1 session
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 433 words
- repo structure, begin → now: code files 545; lines 71,994; median length 96; 90th percentile length 255; over 400 lines 27; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,893; internal imports 924; import cycles 7; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

Test lean plus the closing report alone as the next build; lean does not meet the auditability goal
