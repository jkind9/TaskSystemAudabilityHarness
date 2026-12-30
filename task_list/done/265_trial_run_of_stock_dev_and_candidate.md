---
id: "265"
title: Trial run of stock, dev and candidate
usage_receipt: caed586735f3757b3af86dfd0feb046a9d8e57c998c3cad3116f573c43c9aab8
status: done
session: 458865af-8c39-43a9-8888-fd00ede82cb0
item: trial-run
files:
  - docs/harness-investigation/build/trial-run.md
created: 2026-12-30
---
# Trial run of stock, dev and candidate

## Goal

Trial run of stock, dev and candidate

Adopt if: Every session is accounted for with its score, tokens, time and any web lookup. Each problem in the benchmark itself is named and fixed or listed. No winner is declared.

## Plan

1. Trial run of stock, dev and candidate

## Files

- docs/harness-investigation/build/trial-run.md (+138 -0, 138 lines)

## Checked

- `run.cjs and coding.cjs trial commands, then coding.cjs grade trial-coding -> all exit 0, 15 of 15 sessions valid and graded, 17,677,543 raw tokens of a 32 million cap`
- verdict: adopted (adopt if: Every session is accounted for with its score, tokens, time and any web lookup. Each problem in the benchmark itself is named and fixed or listed. No winner is declared.); result docs/harness-investigation/build/trial-run.md sha256 507017e00786; row in task_list/results.jsonl. Commit docs/harness-investigation/build/trial-run.md with the work: an item that needs this result starts once it is committed
- cost: 33 min from begin to finish; Claude tokens priced as 1,957,455 input tokens (input ×1: 112; cache write ×1.25: 601,245, ×2: 0; cache read ×0.1: 8,664,266; output ×5: 67,872); 1 session
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 1029 words
- repo structure, begin → now: code files 292; lines 40,749; median length 99; 90th percentile length 280; over 400 lines 18; over 800 lines 1; deepest folder level 4; lines in repeated 6-line blocks 900; internal imports 448; import cycles 1; largest harness/scripts/lib/install-lifecycle.js (1,209 lines); fullest folder harness/task-system/tests (58 code files); most imported harness/task-system/tests/queue-fixture.js (by 40 files)
- also changed, not this task's: 2 files (not judged)

## Left over

Queued as bench-repair and handover-test: let sessions delete their files, fix Python temporary folders, choose tasks with room to differ, use more than one coding problem and group linked checks, count finish refusals and list pip apart from lookups, explain the 80,080 token gap, cause one real timeout and one ceiling stop with owner approval, run timed sessions with equal company, build the handover test, and correct two small report faults.
