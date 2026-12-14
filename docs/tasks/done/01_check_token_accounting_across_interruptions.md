---
id: "01"
title: Check token accounting across interruptions
status: done
session: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
item: p02-meter
files:
  - study/meter.cjs
  - study/meter.test.cjs
  - harness/task-system/tests/test_usage_totals.js
  - harness/task-system/usage-total.js
  - harness/task-system/usage.js
created: 2026-12-14
---
# Check token accounting across interruptions

## In plain English

A restart can hide some work or count it twice. Replay the same requests with and without a restart. Mark gaps as unknown.

Both synthetic streams recover 34 requests and 1,678,689 cache reads. Using the last counter after reset misses 647,269. Eleven corruptions and an empty stream withhold totals. No real token, cost, allowance or coverage estimate follows from the replay.

## Goal

Test the accounting method on known streams before interpreting shorter output.

Adopt if: Both complete streams recover exactly 34 requests and 1,678,689 reads in the specified fixture. Duplicates add zero. Every incomplete or ambiguous stream withholds savings.

## Plan

1. Recreate the overnight example with known event boundaries. Replay continuous and reset counts, duplicates, overlapping roles, a missing final event, absent output and ambiguous cache fields.
2. Run `node --test study/meter.test.cjs harness/task-system/tests/test_usage_totals.js`. Compare against an independent sum by role and request. Keep bytes, elapsed time, fresh input, cache reads, cache writes, output, allowance and charges separate.
3. Reconcile startup, retrieval, retries, tests, failures, reviews, recovery and closure. Include a deliberately wrong last-counter-only estimate. Record coverage by family.

Estimate: 30 min offline.

## Files

- study/meter.cjs (+36 -0, 36 lines)
- study/meter.test.cjs (+49 -0, 49 lines)

## Checked

- `node --test --test-concurrency=2 --test-reporter=spec study/meter.test.cjs harness/task-system/tests/test_usage_totals.js -> exit 0`
- verdict: adopted (adopt if: Both complete streams recover exactly 34 requests and 1,678,689 reads in the specified fixture. Duplicates add zero. Every incomplete or ambiguous stream withholds savings.); result docs/tasks/checks/01.json sha256 4991f09508a2; row in docs/tasks/results.jsonl. Commit docs/tasks/checks/01.json with the work: an item that needs this result starts once it is committed
- cost: 1 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: study/meter.test.cjs::both boundaries agree with an independent per-role count over all 34 requests, study/meter.test.cjs::unknown totals stay unknown even when the last whole segment vanishes
- new duplicate blocks: 0
- complexity share (functions over 10): 0.77 (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 184 words
- repo structure, begin → now: code files 405 → 407; lines 56,329 → 56,414; median length 92 → 91; 90th percentile length 282; over 400 lines 25; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,757; internal imports 523 → 524; import cycles 3; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/lean-board.js (by 24 files)

## Left over

No real token, cost, allowance or coverage estimate follows from the replay.
