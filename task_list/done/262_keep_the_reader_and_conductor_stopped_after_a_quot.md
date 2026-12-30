---
id: "262"
title: Keep the reader and Conductor stopped after a quota refusal
usage_receipt: 64995bddfa251fefea38a52f416bb9598dc487247ffa7e9d23fdda6440b39678
status: done
session: 458865af-8c39-43a9-8888-fd00ede82cb0
item: billing-restart
files:
  - tools/discern/reader.cjs
  - tools/redesign/8-conductor/trial.cjs
  - tools/discern/tests/reader.test.cjs
  - tools/redesign/8-conductor/cases.test.cjs
  - tools/discern/tests/cost-rehearsal.test.cjs
  - docs/harness-investigation/build/billing-restart.md
created: 2026-12-30
---
# Keep the reader and Conductor stopped after a quota refusal

## Goal

Does a restart still forget a stop or a charge?

Adopt if: A bare restart starts no jobs after a quota refusal or partial usage. Every attempt is counted once. No model calls.

## Plan

1. Reproduce with node --test tools/discern/tests/cost-rehearsal.test.cjs. 2. Reuse the DISCERN repair from task 250 for the reader and the Conductor. Keep failed attempts and partial usage in the total. 3. Repeat the restart three times with simulated jobs. This does not hold up the practice comparison. It uses the DISCERN controller only.

## Files

- docs/harness-investigation/build/billing-restart.md (+121 -0, 121 lines)
- tools/discern/reader.cjs (+25 -15, 135 lines)
- tools/discern/tests/cost-rehearsal.test.cjs (+152 -29, 287 lines)
- tools/redesign/8-conductor/trial.cjs (+19 -16, 141 lines)

## Checked

- `node --test tools/discern/tests/cost-rehearsal.test.cjs -> 10 of 10 pass in each of three runs; with the exit code line removed from trial.cjs, 4 of 10 fail`
- verdict: inconclusive (adopt if: A bare restart starts no jobs after a quota refusal or partial usage. Every attempt is counted once. No model calls.); result docs/harness-investigation/build/billing-restart.md sha256 39e7f5dfe848; row in task_list/results.jsonl. Commit docs/harness-investigation/build/billing-restart.md with the work: an item that needs this result starts once it is committed
- cost: 17 min from begin to finish; Claude tokens priced as 4,172,180 input tokens (input ×1: 248; cache write ×1.25: 1,150,102, ×2: 0; cache read ×0.1: 17,539,595; output ×5: 196,069); 1 session
- tests the diff adds: tools/discern/tests/cost-rehearsal.test.cjs::DISCERN stays stopped on a restart and the gate reader still does not
- new duplicate blocks: 0
- complexity share (functions over 10): 0.15 (was 0.18)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 4 in 1209 words: same-opening "the", same-opening "the", bold-labels "4 items", bold-labels "5 items"
- repo structure, begin → now: code files 281; lines 38,440 → 38,576; median length 97; 90th percentile length 263 → 280; over 400 lines 16; over 800 lines 1; deepest folder level 4; lines in repeated 6-line blocks 887; internal imports 420 → 421; import cycles 0; largest harness/scripts/lib/install-lifecycle.js (1,209 lines); fullest folder harness/task-system/tests (52 code files); most imported harness/task-system/tests/queue-fixture.js (by 35 files)
- also changed, not this task's: 5 files (not judged)

## Left over

Owner decision: may tools/redesign/gate/readers.cjs change? Proposed: in collect, use dispatch from meter.cjs instead of pool, with one row per vote, and save each charge and its partial flag before the vote. The wrappers in 9-style/pilot.cjs must return those fields. Every freeze made before it would need redoing. Limits: (1) Deleting or editing the ledger can clear a stop or lose charges; this guards against accidents, not tampering. (2) After a worker exits 1 with a complete charge, a bare restart starts the next job. (3) After a crash during a cleared retry, between archiving and the new start, a bare restart starts jobs. (4) A crash before a charge is saved leaves it out of the total, and the run holds. (5) A Conductor session that uses a helper holds for good, and real clients cannot clear a hold. (6) reader-open.cjs and replay-reports.cjs look to share the old fault, from reading only.
