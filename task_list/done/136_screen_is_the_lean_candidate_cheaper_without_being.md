---
id: "136"
title: Screen: is the lean candidate cheaper without being worse?
usage_receipt: a95084720b183c5be709d0390ed0babc23cbe8a90843fbb2ab4965a480d11fbb
status: done
session: 8c586c1e-ffd7-4921-bfd5-ca614ebb4d8a
item: screen-lean
files:
  - private/candidate-overnight/harness/**
  - docs/harness-investigation/overnight-2026-12-23/screen-lean.md
created: 2026-12-22
---
# Screen: is the lean candidate cheaper without being worse?

## Goal

Check steps 1 to 3 live before adding features. About 17 million tokens and 35 minutes on Luna.

Adopt if: Tokens per item are at least 15% below fixed dev, every item is closed on the board, and full marks are no more than 3 of 18 below fixed dev. This screen cannot prove better answers.

## Plan

1. Commit the lean build in the clone. 2. run.cjs check codex <lean>. 3. run.cjs queue --client codex --passes 2 --name night-lean --arms stock,167ecf8,<lean>. 4. Audit and reader scores on the same runs. 5. If tokens did not fall, find which step failed to help and revert it. Write docs/harness-investigation/overnight-2026-12-23/screen-lean.md.

## Files

- docs/harness-investigation/overnight-2026-12-23/screen-lean.md (+28 -0, 28 lines)

## Checked

- `run.cjs queue night-lean -> 54 of 54 items usable, tokens 9.5M against 12.8M, full marks 7 against 6 of 18, 18 of 18 closed; audit.cjs and reader.cjs scored the same runs`
- verdict: adopted (adopt if: Tokens per item are at least 15% below fixed dev, every item is closed on the board, and full marks are no more than 3 of 18 below fixed dev. This screen cannot prove better answers.); result docs/harness-investigation/overnight-2026-12-23/screen-lean.md sha256 03735d720d0e; row in task_list/results.jsonl. Commit docs/harness-investigation/overnight-2026-12-23/screen-lean.md with the work: an item that needs this result starts once it is committed
- cost: 54 min from begin to finish; Claude tokens priced as 329,004 input tokens (input ×1: 10; cache write ×1.25: 0, ×2: 17,552; cache read ×0.1: 2,690,151; output ×5: 4,975); 1 session
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 354 words
- repo structure, begin → now: code files 545; lines 71,978; median length 96; 90th percentile length 255; over 400 lines 27; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,893; internal imports 924; import cycles 7; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

The score differences are within chance. A chained check can fail without finish knowing; candidate 4 addresses that.
