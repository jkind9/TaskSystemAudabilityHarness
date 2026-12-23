---
id: "157"
title: Freeze the build and check it on Claude
usage_receipt: d0872d283602d64d14581f539febaa1948eb8257ce79bf18bb30570242274257
status: done
session: c5624bcd-7707-444d-99ee-e1f6bb7476bf
item: next-freeze
files:
  - docs/harness-investigation/next-version/next-freeze.md
created: 2026-12-23
---
# Freeze the build and check it on Claude

## Goal

One named commit that later items cannot change.

Adopt if: The suite passes, both no-model checks pass, and the Haiku session closes its item with an answer saved.

## Plan

1. List which changes were adopted. If neither next-report nor next-rely was adopted, stop: skip final-setup, final-analysis, final-coding, final-reader and final-owner-read, and say why. 2. Run the full suite on the tip of branch next. 3. Run node tools/discern/run.cjs check codex <commit> and check claude <commit>. 4. Run one Haiku task: node tools/discern/run.cjs long --client claude --passes 1 --name next-haiku --arms fa2be3b,<commit> --tasks calorimetry/equilibrium/0. 5. Write the commit in docs/harness-investigation/next-version/next-freeze.md.

## Files

- docs/harness-investigation/next-version/next-freeze.md (+23 -0, 23 lines)
- docs/harness-investigation/next-version/next-rely.md (+6 -4, 28 lines)

## Checked

- `harness suite 447 passed, 0 failed; no-model checks on both clients pass; run.cjs long --name next-haiku -> item closed, 3 of 3`
- verdict: adopted (adopt if: The suite passes, both no-model checks pass, and the Haiku session closes its item with an answer saved.); result docs/harness-investigation/next-version/next-freeze.md sha256 dcb22e03d067; row in task_list/results.jsonl. Commit docs/harness-investigation/next-version/next-freeze.md with the work: an item that needs this result starts once it is committed
- cost: 7 min from begin to finish; Claude tokens priced as 311,019 input tokens (input ×1: 14; cache write ×1.25: 0, ×2: 15,692; cache read ×0.1: 2,571,758; output ×5: 4,489); 1 session
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 407 words
- repo structure, begin → now: code files 548; lines 72,215; median length 96; 90th percentile length 255; over 400 lines 27; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,893; internal imports 934; import cycles 7; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

The Haiku check used 2.9 million tokens against an allowance of 2.0.
