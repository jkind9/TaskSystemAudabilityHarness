---
id: "281"
title: Write bigger projects that need helpers and leave work at the cut
usage_receipt: 5dcd7f046915047162ffe733be17e87ebeb116221fe1471080ed2f904074d6f2
status: done
session: 458865af-8c39-43a9-8888-fd00ede82cb0
item: bigger-jobs
files:
  - tools/discern/author.cjs
  - tools/discern/author/prove.cjs
  - tools/discern/author/FORMAT.md
  - tools/discern/tests/author.test.cjs
  - docs/harness-investigation/build/bigger-jobs.md
  - docs/harness-investigation/build/real-use.md
created: 2026-12-31
---
# Write bigger projects that need helpers and leave work at the cut

## Goal

Write bigger projects that need helpers and leave work at the cut

Adopt if: Each project has pieces that can be shared between helpers and at least one whole piece left at the cut. Its hidden tests pass a right answer and fail a wrong one. The author read neither the page nor our rules. The projects are not pushed before the run.

## Plan

1. Write bigger projects that need helpers and leave work at the cut

## Files

- docs/harness-investigation/build/bigger-jobs.md (+116 -0, 116 lines)
- docs/harness-investigation/build/real-use.md (+18 -1, 257 lines)
- tools/discern/author.cjs (+183 -0, 183 lines)
- tools/discern/author/FORMAT.md (+94 -0, 94 lines)
- tools/discern/author/prove.cjs (+145 -0, 145 lines)
- tools/discern/handover.cjs (+20 -8, 169 lines)
- tools/discern/meter.cjs (+1 -1, 235 lines)
- tools/discern/owner.cjs (+10 -6, 203 lines)
- tools/discern/team-score.cjs (+19 -8, 145 lines)
- tools/discern/tests/author.test.cjs (+120 -0, 120 lines)
- tools/discern/tests/checked-faults.test.cjs (+134 -0, 134 lines)
- tools/discern/tests/handover.test.cjs (+13 -2, 110 lines)
- tools/discern/tests/stand-in.cjs (+5 -3, 280 lines)
- tools/discern/tests/team-late.test.cjs (+1 -1, 37 lines)
- tools/discern/worker.cjs (+2 -1, 544 lines)

## Checked

- `node --test tools/discern/tests/author.test.cjs -> 15 passed, 0 failed. A fresh checker recounted tokens and marks of the 16 trial sessions from the saved files and got the same totals`
- verdict: inconclusive (adopt if: Each project has pieces that can be shared between helpers and at least one whole piece left at the cut. Its hidden tests pass a right answer and fail a wrong one. The author read neither the page nor our rules. The projects are not pushed before the run.); result docs/harness-investigation/build/bigger-jobs.md sha256 ad4c2b8a7e1a; row in task_list/results.jsonl. Commit docs/harness-investigation/build/bigger-jobs.md with the work: an item that needs this result starts once it is committed
- cost: 487 min from begin to finish; Claude tokens priced as 3,736,613 input tokens (input ×1: 176; cache write ×1.25: 1,022,714, ×2: 0; cache read ×0.1: 15,948,791; output ×5: 172,633); 1 session
- tests the diff adds: tools/discern/tests/author.test.cjs::a sound project is proved, tools/discern/tests/author.test.cjs::the prover names each fault, tools/discern/tests/author.test.cjs::a desk holds the brief, the format and a sample, and nothing of ours, tools/discern/tests/author.test.cjs::a newer version of a project keeps the older one, tools/discern/tests/author.test.cjs::findings name every piece that is not right and what the solver said, tools/discern/tests/checked-faults.test.cjs::the message goes out at the latest when the cut's piece passes, and the ten calls count from it, tools/discern/tests/checked-faults.test.cjs::the limit in minutes still holds if the piece passed and the message cannot go out, tools/discern/tests/checked-faults.test.cjs::once the message is out, a lead gets its ten calls also after the limit in minutes, and 6 more
- new duplicate blocks: 0
- complexity share (functions over 10): 0.48 (was 0.47)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 3 in 2101 words: bold-labels "4 items", bold-labels "3 items", bold-labels "4 items"
- repo structure, begin → now: code files 431 → 440; lines 50,794 → 52,047; median length 88 → 89; 90th percentile length 238 → 237; over 400 lines 18; over 800 lines 1; deepest folder level 7; lines in repeated 6-line blocks 1,008; internal imports 731 → 769; import cycles 1; largest harness/scripts/lib/install-lifecycle.js (1,209 lines); fullest folder harness/task-system/tests (61 code files); most imported harness/task-system/tests/queue-fixture.js (by 42 files)
- also changed, not this task's: 14 files (not judged)

## Left over

The owner chooses the next kind of test in relay-test. reader-faults repairs the readers. The overnight run has not started.
