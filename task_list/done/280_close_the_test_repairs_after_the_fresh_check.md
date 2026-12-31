---
id: "280"
title: Close the test repairs after the fresh check
status: done
session: 458865af-8c39-43a9-8888-fd00ede82cb0
files:
  - tools/discern/tests/team-parts.test.cjs
  - tools/discern/readers/report.cjs
  - tools/discern/first-run.cjs
  - docs/harness-investigation/build/real-use.md
  - docs/harness-investigation/build/run-repairs.md
  - docs/harness-investigation/build/handover-test.md
  - docs/harness-investigation/build/first-run.md
  - HANDOVER.md
  - tools/discern/owner.cjs
created: 2026-12-31
---
# Close the test repairs after the fresh check

## Goal

The points the fresh checker left are closed and the repairs are committed

## Plan

1. Make the test that hung end by itself. 2. Warn beside the proof marks. 3. At most three sessions at once. 4. Complete the written rules. 5. Run the suite and commit.

## Files

- HANDOVER.md (+1 -1, 141 lines)
- docs/harness-investigation/build/first-run.md (+3 -1, 95 lines)
- docs/harness-investigation/build/handover-test.md (+1 -1, 174 lines)
- docs/harness-investigation/build/real-use.md (+7 -1, 240 lines)
- docs/harness-investigation/build/run-repairs.md (+13 -7, 160 lines)
- tools/discern/first-run.cjs (+1 -1, 78 lines)
- tools/discern/owner.cjs (+5 -2, 199 lines)
- tools/discern/readers/report.cjs (+4 -2, 127 lines)
- tools/discern/tests/team-parts.test.cjs (+12 -3, 320 lines)

## Checked

- `node tools/discern/run.cjs check stock 90e0bd3 e20cb62 -> clean on all three; node tools/discern/client-check.cjs handover -> exit 0`
- cost: 20 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: tools/discern/tests/team-parts.test.cjs::no session is cut before the owner\
- new duplicate blocks: 0
- complexity share (functions over 10): 0.33 (was 0.32)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 1 in 839 words: bold-labels "6 items"
- repo structure, begin → now: code files 431; lines 50,780 → 50,794; median length 88; 90th percentile length 238; over 400 lines 18; over 800 lines 1; deepest folder level 7; lines in repeated 6-line blocks 1,008; internal imports 731; import cycles 1; largest harness/scripts/lib/install-lifecycle.js (1,209 lines); fullest folder harness/task-system/tests (61 code files); most imported harness/task-system/tests/queue-fixture.js (by 42 files)

## Left over

second-run waits on bigger-jobs and the owner. The fault in owner.cjs was found and fixed after the fresh check, so nobody but the lead has looked at that fix.
