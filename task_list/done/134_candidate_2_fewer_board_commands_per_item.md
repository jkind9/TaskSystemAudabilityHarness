---
id: "134"
title: Candidate 2: fewer board commands per item
usage_receipt: 741ca37067251b307f0ac78aa9f0b908b14f497689ab3b4664b4faf781e0a3a6
status: done
session: 8c586c1e-ffd7-4921-bfd5-ca614ebb4d8a
item: cand-calls
files:
  - private/candidate-overnight/harness/**
  - docs/harness-investigation/overnight-2026-12-23/cand-calls.md
created: 2026-12-22
---
# Candidate 2: fewer board commands per item

## Goal

Cut token use at its measured source: 70 of 194 commands in our build's queue runs called the board tool.

Adopt if: A queue of three needs at most 7 board calls in rehearsal, output bytes fall by at least 40%, and the full suite passes.

## Plan

1. List each board call in the six saved sessions and what it was for. 2. Make one call do the work of several: begin joins the queue when the owner has confirmed the worker and prints the item's brief; finish prints the next ready item. Keep every existing refusal and hold. 3. Shorten command output to what the next step needs. 4. Rehearse a queue of three and count calls and output bytes. Write docs/harness-investigation/overnight-2026-12-23/cand-calls.md.

## Files

- docs/harness-investigation/overnight-2026-12-23/cand-calls.md (+26 -0, 26 lines)

## Checked

- `scripted queue of three -> 5 board calls against 11, output 3,797 bytes against 6,982; full suite -> 425 pass, 0 fail, 2 skipped`
- verdict: adopted (adopt if: A queue of three needs at most 7 board calls in rehearsal, output bytes fall by at least 40%, and the full suite passes.); result docs/harness-investigation/overnight-2026-12-23/cand-calls.md sha256 7674d643880c; row in task_list/results.jsonl. Commit docs/harness-investigation/overnight-2026-12-23/cand-calls.md with the work: an item that needs this result starts once it is committed
- cost: 7 min from begin to finish; Claude tokens priced as 591,714 input tokens (input ×1: 18; cache write ×1.25: 0, ×2: 31,106; cache read ×0.1: 4,376,989; output ×5: 18,357); 1 session
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 402 words
- repo structure, begin → now: code files 545; lines 71,978; median length 96; 90th percentile length 255; over 400 lines 27; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,893; internal imports 924; import cycles 7; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

Live token savings are measured in screen-lean.
