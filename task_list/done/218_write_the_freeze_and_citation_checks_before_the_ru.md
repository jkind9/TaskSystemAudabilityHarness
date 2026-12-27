---
id: "218"
title: Write the freeze and citation checks before the runs
usage_receipt: 3ba2fab619332c3530546654bc7b38539c774638b3807a54354245190f99ad06
status: done
session: 632b3925-1f18-4ede-a963-fe4262ae8520
item: prep-audit
files:
  - tools/redesign/gate/freeze.cjs
  - tools/redesign/gate/citations.cjs
  - tools/redesign/gate/audit.test.cjs
  - docs/harness-investigation/build/prep-audit.md
created: 2026-12-27
---
# Write the freeze and citation checks before the runs

## Goal

Make the evidence audit a script fixed before any comparison result exists.

Adopt if: The freeze script records hashes and fails after any recorded file changes. The citation script finds a planted wrong commit and accepts a right one, and it accounts for all nine candidate runs of the first look.

## Plan

1. tools/redesign/gate/freeze.cjs writes and verifies commits, tool hashes, inputs, client and runtime versions. 2. tools/redesign/gate/citations.cjs opens every commit a candidate record or closing message cites and compares the answer with the scored file. 3. Test both without a model.

## Files

- docs/harness-investigation/build/prep-audit.md (+37 -0, 37 lines)
- tools/redesign/gate/audit.test.cjs (+54 -0, 54 lines)
- tools/redesign/gate/citations.cjs (+66 -0, 66 lines)
- tools/redesign/gate/freeze.cjs (+61 -0, 61 lines)

## Checked

- `node --test tools/redesign/gate/audit.test.cjs -> exit 0`
- verdict: adopted (adopt if: The freeze script records hashes and fails after any recorded file changes. The citation script finds a planted wrong commit and accepts a right one, and it accounts for all nine candidate runs of the first look.); result task_list/checks/218.json sha256 a07368055aaa; row in task_list/results.jsonl. Commit task_list/checks/218.json with the work: an item that needs this result starts once it is committed
- cost: 2 min from begin to finish; Claude tokens priced as 314,883 input tokens (input ×1: 8; cache write ×1.25: 0, ×2: 15,154; cache read ×0.1: 2,402,017; output ×5: 8,873); 1 session
- tests the diff adds: tools/redesign/gate/audit.test.cjs::a right commit opens the answer; an earlier, unknown or missing one is told apart, tools/redesign/gate/audit.test.cjs::the freeze names whatever changed, and line endings alone are no change
- new duplicate blocks: 0
- complexity share (functions over 10): 0 (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 431 words
- repo structure, begin → now: code files 308 → 311; lines 46,653 → 46,834; median length 100; 90th percentile length 309 → 299; over 400 lines 24; over 800 lines 4; deepest folder level 5; lines in repeated 6-line blocks 1,220 → 1,227; internal imports 378 → 383; import cycles 1; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)
- repo repetition counts matching lines across the checkout. The duplicate check needs 6 meaningful added lines in one run.

## Left over

Most sessions on both builds never commit their answer, so many runs will have no commit to open. They are reported apart.
