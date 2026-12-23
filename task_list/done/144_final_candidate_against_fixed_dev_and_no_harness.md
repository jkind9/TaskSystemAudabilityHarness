---
id: "144"
title: Final: candidate against fixed dev and no harness
usage_receipt: 9e44a07e2e9facbf3201b0371ab771a6f27919affca632dfe9856a99ab348a75
status: done
session: 8c586c1e-ffd7-4921-bfd5-ca614ebb4d8a
item: final-long
files:
  - docs/harness-investigation/overnight-2026-12-23/final-long.md
created: 2026-12-23
---
# Final: candidate against fixed dev and no harness

## Goal

Answer the main question with enough runs to decide. About 56 million tokens and 2 hours 45 minutes on Luna.

Adopt if: The rule already in tasks.json, against fixed dev. Against plain Luna the candidate must also not be worse. Anything else is inconclusive.

## Plan

1. Check the tokens spent so far against the cap. 2. run.cjs long --client codex --passes 3 --name night-final --arms stock,167ecf8,<chosen>. Use 2 passes if it starts after 04:00, and say that it finds fewer real gains. 3. Read the result once, when it is complete. Write docs/harness-investigation/overnight-2026-12-23/final-long.md.

## Files

- docs/harness-investigation/overnight-2026-12-23/final-long.md (+42 -0, 42 lines)

## Checked

- `node tools/discern/run.cjs long --passes 2 --cap 45 --name night-final -> stopped at the cap, 130 of 192 sessions; full marks 19, 16, 20 of 43; tokens 8.9, 20.8, 16.0 million`
- verdict: inconclusive (adopt if: The rule already in tasks.json, against fixed dev. Against plain Luna the candidate must also not be worse. Anything else is inconclusive.); result docs/harness-investigation/overnight-2026-12-23/final-long.md sha256 07df5244e568; row in task_list/results.jsonl. Commit docs/harness-investigation/overnight-2026-12-23/final-long.md with the work: an item that needs this result starts once it is committed
- cost: 139 min from begin to finish; Claude tokens priced as 517,851 input tokens (input ×1: 14; cache write ×1.25: 0, ×2: 198,721; cache read ×0.1: 907,099; output ×5: 5,937); 1 session
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 2 in 455 words: same-opening "the", bold-labels "4 items"
- repo structure, begin → now: code files 545; lines 71,994; median length 96; 90th percentile length 255; over 400 lines 27; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,893; internal imports 924; import cycles 7; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

62 planned sessions were not run because of the token cap; finishing them needs about 24 million tokens and the owner's go
