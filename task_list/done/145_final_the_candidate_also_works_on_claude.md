---
id: "145"
title: Final: the candidate also works on Claude
usage_receipt: 3f9aaa9eee41c7c39efd4e898a31e656c07941f677533112c41fb6e2b12474cd
status: done
session: 8c586c1e-ffd7-4921-bfd5-ca614ebb4d8a
item: final-claude
files:
  - docs/harness-investigation/overnight-2026-12-23/final-claude.md
created: 2026-12-23
---
# Final: the candidate also works on Claude

## Goal

Catch a break on Claude. About 27 million tokens and 35 minutes on Haiku.

Adopt if: Every item is closed on the board, no refusal loops, tokens per item are below fixed dev, and full marks are no more than 3 of 9 lower.

## Plan

1. Check the token cap. 2. run.cjs check claude <chosen>. 3. run.cjs queue --client claude --passes 1 --width 3 --name night-claude --arms 167ecf8,<chosen>. 4. Audit scores. Write docs/harness-investigation/overnight-2026-12-23/final-claude.md.

## Files

- docs/harness-investigation/overnight-2026-12-23/final-claude.md (+18 -0, 18 lines)

## Checked

- `run.cjs check claude fa2be3b -> works a queue of three; run.cjs quick --client claude --cap 2.4 --name night-claude -> 3 of 4 sessions, all items closed, no board command refused`
- verdict: inconclusive (adopt if: Every item is closed on the board, no refusal loops, tokens per item are below fixed dev, and full marks are no more than 3 of 9 lower.); result docs/harness-investigation/overnight-2026-12-23/final-claude.md sha256 0cea6bb09043; row in task_list/results.jsonl. Commit docs/harness-investigation/overnight-2026-12-23/final-claude.md with the work: an item that needs this result starts once it is committed
- cost: 10 min from begin to finish; Claude tokens priced as 139,253 input tokens (input ×1: 12; cache write ×1.25: 0, ×2: 9,908; cache read ×0.1: 994,604; output ×5: 3,993); 1 session
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 221 words
- repo structure, begin → now: code files 545; lines 71,994; median length 96; 90th percentile length 255; over 400 lines 27; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,893; internal imports 924; import cycles 7; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

Run the planned Claude queue comparison, about 27 million tokens, before any release
