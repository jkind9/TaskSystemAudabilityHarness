---
id: "11"
title: Respect a pause when two checks change order
status: done
session: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
item: p12-order
files:
  - study/order.test.cjs
  - harness/task-system/tests/queue-fixture.js
  - harness/task-system/tests/test_lean_flow.js
  - harness/task-system/tests/test_queue_claims.js
  - harness/task-system/tests/test_queue_hold.js
  - Reports/p12.txt
created: 2026-12-14
---
# Respect a pause when two checks change order

## In plain English

A second instruction could erase the first check. Reorder the checks during a pause and finish them in both orders. Confirm that the review waits for both.

Both finish orders respected the hold and the corrected order. Failed or uncommitted checks blocked review and a second claim failed. No new gate is needed. Controlled local sessions only. No live workers or general concurrency guarantee.

## Goal

Compare queue admission and claim behavior with a single proposed improvement, using the release as control.

Adopt if: Neither check starts under the hold. Review opens exactly once after both valid commits and permission. No dropped correction, unauthorized claim or partial edit. Retain only a demonstrated repair or fewer steps at equal coverage.

## Plan

1. Replay the same two prerequisites, owner correction, pause, failed check and cancellation. Include a second worker without permission. Verify the actual claim path as well as the displayed order.
2. Run `node --test study/order.test.cjs harness/task-system/tests/test_lean_flow.js harness/task-system/tests/test_queue_claims.js harness/task-system/tests/test_queue_hold.js`. Finish A first, then B first. Withhold one commit each time.
3. Record actor, ordered events, blocked reasons, claim count and steps until the eligible action. Re-run an empty wait and a conflicting instruction. Keep fixed dev if it already performs as well.

Estimate: 40 min offline.

## Files

- Reports/p12.txt (+89 -0, 89 lines)
- study/order.test.cjs (+36 -0, 36 lines)

## Checked

- `node --test study/order.test.cjs harness/task-system/tests/test_lean_flow.js harness/task-system/tests/test_queue_claims.js harness/task-system/tests/test_queue_hold.js -> all checks passed with stable input hashes. See Reports/p12.txt for named results.`
- verdict: measured (adopt if: Neither check starts under the hold. Review opens exactly once after both valid commits and permission. No dropped correction, unauthorized claim or partial edit. Retain only a demonstrated repair or fewer steps at equal coverage.); result Reports/p12.txt sha256 63ee64611b1f; row in docs/tasks/results.jsonl. Commit Reports/p12.txt with the work: an item that needs this result starts once it is committed
- cost: 2 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 1182 words
- repo structure, begin → now: code files 421 → 422; lines 56,953 → 56,989; median length 89; 90th percentile length 275; over 400 lines 25; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,775; internal imports 536 → 537; import cycles 3; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)

## Left over

Controlled local sessions only. No live workers or general concurrency guarantee.
