---
id: "263"
title: Make the comparison fair and ready for three sides
usage_receipt: 923424ddaa6f13215e73870f88a6e62e276ffba41f4e6e84019b7fc669eca7f7
status: done
session: 458865af-8c39-43a9-8888-fd00ede82cb0
item: fair-benchmark
files:
  - tools/discern/run.cjs
  - tools/discern/coding.cjs
  - tools/discern/worker.cjs
  - tools/discern/plan.cjs
  - tools/discern/meter.cjs
  - tools/discern/allowance.cjs
  - tools/discern/tests/allowance.test.cjs
  - tools/discern/tests/coding.test.cjs
  - tools/discern/tests/discern.test.cjs
  - tools/discern/tests/meter.test.cjs
  - tools/discern/tests/cost-rehearsal.test.cjs
  - tools/discern/README.md
  - docs/harness-investigation/build/fair-benchmark.md
created: 2026-12-30
---
# Make the comparison fair and ready for three sides

## Goal

Make the comparison fair and ready for three sides

Adopt if: Stock, dev 90e0bd3 and the candidate get the same tasks, model, effort, time limit, network and rotating order. Haiku and Sonnet both work in a dry run. No step uses an OpenAI model. A run refuses to start on too little or stale usage allowance. A fresh checker finds no advantage given to one side.

## Plan

1. Make the comparison fair and ready for three sides

## Files

- docs/harness-investigation/build/fair-benchmark.md (+309 -0, 309 lines)
- docs/harness-investigation/build/workers-ready.md (+0 -1, 136 lines)
- harness/task-system/queue.js (+2 -2, 800 lines)
- harness/task-system/tests/test_lean_flow.js (+1 -1, 649 lines)
- tools/discern/README.md (+12 -6, 159 lines)
- tools/discern/allowance.cjs (+77 -0, 77 lines)
- tools/discern/coding.cjs (+64 -29, 198 lines)
- tools/discern/meter.cjs (+51 -9, 187 lines)
- tools/discern/plan.cjs (+57 -6, 196 lines)
- tools/discern/run.cjs (+33 -14, 187 lines)
- tools/discern/tests/allowance.test.cjs (+109 -0, 109 lines)
- tools/discern/tests/coding.test.cjs (+36 -1, 109 lines)
- tools/discern/tests/discern.test.cjs (+58 -3, 222 lines)
- tools/discern/tests/meter.test.cjs (+200 -0, 541 lines)
- tools/discern/worker.cjs (+111 -24, 459 lines)

## Checked

- `node --test tools/discern/tests/*.test.cjs -> 133 passed, 0 failed; the five trial commands with --dry, --cap 32 and 239d162 -> all exit 0, nothing started`
- verdict: adopted (adopt if: Stock, dev 90e0bd3 and the candidate get the same tasks, model, effort, time limit, network and rotating order. Haiku and Sonnet both work in a dry run. No step uses an OpenAI model. A run refuses to start on too little or stale usage allowance. A fresh checker finds no advantage given to one side.); result docs/harness-investigation/build/fair-benchmark.md sha256 91554d32b053; row in task_list/results.jsonl. Commit docs/harness-investigation/build/fair-benchmark.md with the work: an item that needs this result starts once it is committed
- cost: 96 min from begin to finish; Claude tokens priced as 13,872,462 input tokens (input ×1: 476; cache write ×1.25: 4,749,394, ×2: 0; cache read ×0.1: 58,172,888; output ×5: 423,591); 1 session
- tests the diff adds: tools/discern/tests/allowance.test.cjs::a fresh reading with room starts, and a full one does not, tools/discern/tests/allowance.test.cjs::a missing, old, future, partial or foreign reading refuses, tools/discern/tests/allowance.test.cjs::a weekly limit counts only for the model it belongs to, tools/discern/tests/allowance.test.cjs::the newest reading decides, in either direction, and a cut log line is skipped, tools/discern/tests/allowance.test.cjs::a real launch without a reading creates nothing, tools/discern/tests/allowance.test.cjs::a running campaign holds near the limit, and a window that has reset is ignored, tools/discern/tests/allowance.test.cjs::a running campaign holds when its figures are missing or old, tools/discern/tests/allowance.test.cjs::a newer benchmark log does not hide a separate Sonnet limit, and 24 more
- new duplicate blocks: 0
- complexity share (functions over 10): 0.48 (was 0.46)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 4 in 3235 words: same-opening "the", same-opening "the", same-opening "add", bold-labels "7 items"
- repo structure, begin → now: code files 281 → 292; lines 38,576 → 40,749; median length 97 → 99; 90th percentile length 280; over 400 lines 16 → 18; over 800 lines 1; deepest folder level 4; lines in repeated 6-line blocks 887 → 900; internal imports 421 → 448; import cycles 0 → 1; largest harness/scripts/lib/install-lifecycle.js (1,209 lines); fullest folder harness/task-system/tests (58 code files); most imported harness/task-system/tests/queue-fixture.js (by 40 files)
- repo repetition counts matching lines across the checkout. The duplicate check needs 6 meaningful added lines in one run.
- also changed, not this task's: 34 files (not judged)

## Left over

Open /usage before the first start, because the saved reading is too old. Whether the client accepts Sonnet 5.6 is unknown. With cap 32, a replay loses a coding session in about one trial in four if Sonnet uses twice Haiku's tokens. The handover test runner is not built.
