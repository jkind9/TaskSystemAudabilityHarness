---
id: "234"
title: Stop practice launches on incomplete costs or insufficient allowance
status: done
session: 01a2c6b4-bb20-7d43-b72f-a598427977eb
item: practice-meter
files:
  - docs/harness-investigation/build/practice-meter.md
  - tools/discern/plan.cjs
  - tools/discern/coding.cjs
  - tools/discern/run.cjs
  - tools/discern/worker.cjs
  - tools/discern/codex.cjs
  - tools/discern/meter.cjs
  - tools/discern/tests/meter.test.cjs
created: 2026-12-30
---
# Stop practice launches on incomplete costs or insufficient allowance

## Goal

Can the two practice runners account for every attempt without dispatching after a stop? Distinguish a pool error from an unbounded provider. Offline only.

Adopt if: Offline probes show incomplete costs and quota stop new work, failed attempts survive resume, no duplicate charge occurs, and a practice job cannot launch without a sufficient verified bound.

## Plan

1. Reproduce partial, quota, resume and concurrent near-cap cases with fake workers. 2. Protect both practice entry points while preserving historical thresholds, inputs, retry rules and earlier evidence. Use proven reservations only. 3. Verify with offline tests including a pending low-memory lane. Document which provider limits still cannot be enforced. No paid calls.

## Files

- docs/harness-investigation/build/practice-meter.md (+32 -0, 32 lines)
- tools/discern/codex.cjs (+15 -5, 125 lines)
- tools/discern/coding.cjs (+15 -20, 163 lines)
- tools/discern/meter.cjs (+124 -0, 124 lines)
- tools/discern/plan.cjs (+27 -7, 145 lines)
- tools/discern/run.cjs (+16 -28, 168 lines)
- tools/discern/tests/meter.test.cjs (+262 -0, 262 lines)
- tools/discern/worker.cjs (+27 -8, 372 lines)

## Checked

- `node --test --test-reporter=spec 'tools/discern/tests/*.test.cjs' -> exit 0`
- verdict: adopted (adopt if: Offline probes show incomplete costs and quota stop new work, failed attempts survive resume, no duplicate charge occurs, and a practice job cannot launch without a sufficient verified bound.); result task_list/checks/234.json sha256 43c462bd59cf; row in task_list/results.jsonl. Commit task_list/checks/234.json with the work: an item that needs this result starts once it is committed
- cost: 15 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: tools/discern/tests/meter.test.cjs::a reservation includes every running lane and releases unused tokens, tools/discern/tests/meter.test.cjs::a lane waiting for RAM rechecks the stop before taking a row, tools/discern/tests/meter.test.cjs::missing or malformed counts cannot become NaN, savings or further launches, tools/discern/tests/meter.test.cjs::a renamed coding run rejects Windows path aliases before any launch, tools/discern/tests/meter.test.cjs::new uncapped campaigns require both receipts, old uncapped plans can still resume, tools/discern/tests/meter.test.cjs::ordinary quick, long and queue campaigns retain their completed-spend rule, tools/discern/tests/meter.test.cjs::Codex retains completed charges and holds incomplete or failed turns, tools/discern/tests/meter.test.cjs::Claude checks the final usage fields, outstanding messages, helper coverage and service errors
- new duplicate blocks: 0
- complexity share (functions over 10): 0.41 (was 0.28)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 1 in 868 words: same-opening "the"
- repo structure, begin → now: code files 319 → 321; lines 47,754 → 48,192; median length 100; 90th percentile length 299 → 296; over 400 lines 24; over 800 lines 4; deepest folder level 5; lines in repeated 6-line blocks 1,227 → 1,233; internal imports 403 → 412; import cycles 1; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)
- repo repetition counts matching lines across the checkout. The duplicate check needs 6 meaningful added lines in one run.
- also changed, not this task's: 5 files (not judged)

## Left over

No verified raw token bound or current provider allowance. Restore the pinned setup before authorised practice.
