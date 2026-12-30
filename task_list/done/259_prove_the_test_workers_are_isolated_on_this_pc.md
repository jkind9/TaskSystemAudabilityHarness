---
id: "259"
title: Prove the test workers are isolated on this PC
usage_receipt: 5dceba057b093a9607c325f958d31632baa3af360a2167684501038379f6acba
status: done
session: 458865af-8c39-43a9-8888-fd00ede82cb0
item: workers-ready
files:
  - docs/harness-investigation/build/workers-ready.md
  - tools/discern/coding_grade.py
  - tools/discern/test_grader_file_probe.py
  - private/workers-ready/win/state.ps1
  - private/workers-ready/win/probe.py
  - private/workers-ready/win/job.cjs
  - private/workers-ready/win/drive.cjs
  - private/workers-ready/win/compare.cjs
  - tools/discern/README.md
created: 2026-12-30
---
# Prove the test workers are isolated on this PC

## Goal

Can both workers run a harmless job here without reaching private files?

Adopt if: Both workers finish a harmless job. Every blocked path stays blocked. The good program passes and the broken one fails. Nothing outside the benchmark folders changes.

## Plan

1. Task 247 inspected another PC. On this PC C:/tmp/h6 holds Python and rg and the pinned client. WSL holds the pinned runner and catalog. WSL lacks ~/scbench/bin/uv and managed Python. 2. Provide those two in the benchmark folder only. Build the four trial versions. 3. Check the Windows launcher changes permissions only inside C:/tmp/h6. 4. Run one harmless job per worker. Check a readable control, four blocked paths, blocked network and correct grades for a good and a broken program. 5. Dry run both frozen builds. No model calls. Keep the eight reserved problems sealed.

## Files

- docs/harness-investigation/build/workers-ready.md (+137 -0, 137 lines)
- tools/discern/README.md (+3 -3, 153 lines)
- tools/discern/coding_grade.py (+1 -1, 239 lines)
- tools/discern/test_grader_file_probe.py (+6 -6, 183 lines)

## Checked

- `python3 -B tools/discern/test_grader_file_probe.py in Ubuntu -> 16 of 16 passed three times; coding_grade.py check -> exit 0; two scripted Windows sessions -> 19 of 19 private paths blocked each time`
- verdict: adopted (adopt if: Both workers finish a harmless job. Every blocked path stays blocked. The good program passes and the broken one fails. Nothing outside the benchmark folders changes.); result docs/harness-investigation/build/workers-ready.md sha256 4f5895bdbff6; row in task_list/results.jsonl. Commit docs/harness-investigation/build/workers-ready.md with the work: an item that needs this result starts once it is committed
- cost: 31 min from begin to finish; Claude tokens priced as 7,762,464 input tokens (input ×1: 482; cache write ×1.25: 1,944,724, ×2: 0; cache read ×0.1: 34,634,318; output ×5: 373,529); 1 session
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): 0.36 (was 0.36)
- dead code on added lines: not checked (vulture not installed)
- prose patterns: 1 in 1700 words: bold-labels "5 items"
- repo structure, begin → now: code files 281; lines 38,440 → 38,576; median length 97; 90th percentile length 263 → 280; over 400 lines 16; over 800 lines 1; deepest folder level 4; lines in repeated 6-line blocks 887; internal imports 420 → 421; import cycles 0; largest harness/scripts/lib/install-lifecycle.js (1,209 lines); fullest folder harness/task-system/tests (52 code files); most imported harness/task-system/tests/queue-fixture.js (by 35 files)
- also changed, not this task's: 8 files (not judged)

## Left over

The owner must accept the token risk or have the launcher changed before any real session. Run the first real session alone and inspect it. Remake the four trial versions after core-freeze.
