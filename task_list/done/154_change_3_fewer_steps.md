---
id: "154"
title: Change 3: fewer steps
usage_receipt: 4dd5f344f51da45d55ee1c9f0ac29d6d7785b94392eee9ba67f1cb4169472d68
status: done
session: c5624bcd-7707-444d-99ee-e1f6bb7476bf
item: next-steps
files:
  - private/candidate-overnight/harness/**
  - docs/harness-investigation/next-version/next-steps.md
  - tools/discern/worker.cjs
created: 2026-12-23
---
# Change 3: fewer steps

## Goal

One task needs begin and finish only, and a queue loses its separate join step. No model.

Adopt if: A single item takes 2 board commands, a queue of three takes 4 or fewer, both refusals still work, and the suite passes.

## Plan

1. On branch next, let begin --from join the queue when the owner has confirmed that this session runs it. Keep the refusal when another session runs it. 2. Do not send a single item to the queue guide. 3. Count board commands and bytes read back with the scripted single item and the scripted queue of three, for fa2be3b and next. 4. Test that an unconfirmed session and a second runner are still refused. Run the suite. Write docs/harness-investigation/next-version/next-steps.md. Revert if it misses.

## Files

- docs/harness-investigation/next-version/next-steps.md (+26 -0, 26 lines)
- tools/discern/coding.cjs (+1 -1, 152 lines)
- tools/discern/queue.cjs (+5 -2, 88 lines)
- tools/discern/tests/queue.test.cjs (+2 -0, 102 lines)
- tools/discern/worker.cjs (+7 -5, 345 lines)

## Checked

- `scripted runs of both builds -> 1 item takes 2 board commands from 3, 3 items take 4 from 5; harness suite 447 passed, 0 failed`
- verdict: adopted (adopt if: A single item takes 2 board commands, a queue of three takes 4 or fewer, both refusals still work, and the suite passes.); result docs/harness-investigation/next-version/next-steps.md sha256 fc0e7ae4d2b4; row in task_list/results.jsonl. Commit docs/harness-investigation/next-version/next-steps.md with the work: an item that needs this result starts once it is committed
- cost: 3 min from begin to finish; Claude tokens priced as 306,443 input tokens (input ×1: 10; cache write ×1.25: 0, ×2: 37,507; cache read ×0.1: 1,781,091; output ×5: 10,662); 1 session
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): 0.16 (was 0.15)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 299 words
- repo structure, begin → now: code files 548; lines 72,203 → 72,210; median length 96; 90th percentile length 255; over 400 lines 27; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,893; internal imports 934; import cycles 7; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

Measured with a script. The next model run shows whether real workers use fewer steps.
