---
id: "74"
title: Test saving each numerical result with its project path when a queue job finishes
status: done
session: 939a148c-3337-488f-810c-751cc3212f56
files:
  - follow-up/claude-result-citation/README.md
  - follow-up/claude-result-citation/trace.cjs
  - follow-up/claude-result-citation/replay.cjs
  - follow-up/claude-result-citation/replay.test.cjs
  - follow-up/claude-result-citation/results.json
  - follow-up/claude-result-citation/corpus.cjs
  - follow-up/claude-result-citation/corpus.json
  - follow-up/claude-result-citation/shapes.cjs
  - follow-up/claude-result-citation/shapes.json
  - follow-up/claude-result-citation/integrate.cjs
  - follow-up/claude-result-citation/integrate.json
  - follow-up/claude-result-citation/result-capture.js
  - follow-up/claude-result-citation/hook.cjs
  - follow-up/claude-result-citation/hook.json
created: 2026-11-29
---
# Test saving each numerical result with its project path when a queue job finishes

## Goal

Measure whether recording each result file at job completion raises verified-and-cited results in the Study 8 queue without hurting owner steering or adding much token cost, and list the trade-offs

## Plan

1. Trace from the Study 8 receipts why 3 of 4 deployed results lost their citation. 2. Copy the finish and hook paths into experiment variants without editing the harness. 3. Replay the deployed run's file history through each variant and score it with the Study 6 grader rule. 4. Run small Haiku probes of the most promising variant. 5. Research prior art on the web. 6. Write results and trade-offs.

## Files

- follow-up/claude-result-citation/README.md (+143 -0, 143 lines)
- follow-up/claude-result-citation/corpus.cjs (+133 -0, 133 lines)
- follow-up/claude-result-citation/corpus.json (+3438 -0, 3438 lines)
- follow-up/claude-result-citation/hook.cjs (+106 -0, 106 lines)
- follow-up/claude-result-citation/hook.json (+52 -0, 52 lines)
- follow-up/claude-result-citation/integrate.cjs (+51 -0, 51 lines)
- follow-up/claude-result-citation/integrate.json (+57 -0, 57 lines)
- follow-up/claude-result-citation/replay.cjs (+132 -0, 132 lines)
- follow-up/claude-result-citation/replay.test.cjs (+54 -0, 54 lines)
- follow-up/claude-result-citation/result-capture.js (+68 -0, 68 lines)
- follow-up/claude-result-citation/results.json (+590 -0, 590 lines)
- follow-up/claude-result-citation/shapes.cjs (+95 -0, 95 lines)
- follow-up/claude-result-citation/shapes.json (+38 -0, 38 lines)
- follow-up/claude-result-citation/trace.cjs (+36 -0, 36 lines)

## Checked

- `node --test follow-up/claude-result-citation/replay.test.cjs -> 4 passed; node replay.cjs -> 72/77 results cited today, 77/77 with the turn-end capture, 0 rows for unverified files, 0 duplicates; node hook.cjs -> Study 8 board 1/4 to 4/4 cited, 0 characters to the model, +89 ms per Stop`
- cost: 28 min from begin to finish; Claude tokens priced as 652,538 input tokens (input ×1: 84; cache write ×1.25: 111,308, ×2: 0; cache read ×0.1: 4,126,138; output ×5: 20,141); 1 session
- tests the diff adds: follow-up/claude-result-citation/replay.test.cjs::the folder rule learns a folder and name ending; the sibling rule a file name one folder over, follow-up/claude-result-citation/replay.test.cjs::journal spans read local times, and a task never finished stays open, follow-up/claude-result-citation/replay.test.cjs::a stop records only unrecorded shape matches written while no task was open, follow-up/claude-result-citation/replay.test.cjs::the Study 6 numeric check accepts the reference and rejects a changed value
- new duplicate blocks: 0
- complexity share (functions over 10): 0.36 (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 3 in 1818 words: same-opening "the", bold-labels "5 items", bold-labels "8 items"
- repo structure, begin → now: code files 363 → 737; lines 51,625 → 139,659; median length 94 → 115; 90th percentile length 293 → 506; over 400 lines 25 → 106; over 800 lines 4 → 13; deepest folder level 6 → 13; lines in repeated 6-line blocks 3,703 → 58,155; internal imports 421 → 642; import cycles 2; largest experiments/contract-tests/pinned/etl_pipeline/tests/test_checkpoint_3.py (2,166 lines); fullest folder harness/scripts/hooks (53 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)
- repo repetition counts matching lines across the checkout. The duplicate check needs 6 meaningful added lines in one run.

## Left over

No harness change made. One live Haiku probe (about 1 million raw tokens) waits for the owner's go-ahead while the FYLD lanes run. The three upstream queue faults (rank leaves waits_on, empty owner gate, no way to record off-item results) need their own experiment.
