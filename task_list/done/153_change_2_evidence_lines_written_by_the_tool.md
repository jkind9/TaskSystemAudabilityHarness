---
id: "153"
title: Change 2: evidence lines written by the tool
usage_receipt: 96957d59edb3ab294bb6fe592707c144f3d3cb96c06f5b8579650eb8e81f7594
status: done
session: c5624bcd-7707-444d-99ee-e1f6bb7476bf
item: next-evidence
files:
  - private/candidate-overnight/harness/**
  - docs/harness-investigation/next-version/next-evidence.md
  - tools/discern/replay-evidence.cjs
created: 2026-12-23
---
# Change 2: evidence lines written by the tool

## Goal

A reader can see what proves each result without trusting the worker's wording. No model.

Adopt if: It finds all 10 changed results and every planted fault, with no false alarm on the other 75. An unchanged item gains only its label. The suite passes.

## Plan

1. On branch next, save the command, exit code, output hash, result hash and commit when finish runs a check. 2. Label each check run by the tool or reported by the worker. 3. When the report or record is shown, recheck each result file against its saved hash and say changed after closing if it differs. If next-report was reverted, show the labels in the task record. 4. Leave tool cache folders out of the file list. 5. Replay the 85 saved single records from night-final. Plant a changed file, a check that never ran and a missing commit. 6. Run the suite. Write docs/harness-investigation/next-version/next-evidence.md. Revert if it misses.

## Files

- docs/harness-investigation/next-version/next-evidence.md (+28 -0, 28 lines)
- tools/discern/replay-evidence.cjs (+28 -0, 28 lines)

## Checked

- `node tools/discern/replay-evidence.cjs on night-final -> 10 of 10 changed results found, 0 false alarms on 75, 225 of 225 planted faults found; harness suite 443 passed, 0 failed`
- verdict: adopted (adopt if: It finds all 10 changed results and every planted fault, with no false alarm on the other 75. An unchanged item gains only its label. The suite passes.); result docs/harness-investigation/next-version/next-evidence.md sha256 8c88171ce04d; row in task_list/results.jsonl. Commit docs/harness-investigation/next-version/next-evidence.md with the work: an item that needs this result starts once it is committed
- cost: 4 min from begin to finish; Claude tokens priced as 317,197 input tokens (input ×1: 12; cache write ×1.25: 0, ×2: 31,443; cache read ×0.1: 1,935,390; output ×5: 12,152); 1 session
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 1 in 405 words: bold-labels "4 items"
- repo structure, begin → now: code files 547 → 548; lines 72,175 → 72,203; median length 96; 90th percentile length 255; over 400 lines 27; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,893; internal imports 934; import cycles 7; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

The tool cannot tell whether a check the worker reports really ran.
