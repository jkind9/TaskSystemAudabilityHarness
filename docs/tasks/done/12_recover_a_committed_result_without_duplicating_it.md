---
id: "12"
title: Recover a committed result without duplicating it
status: done
session: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
item: p13-handoff
files:
  - study/handoff.test.cjs
  - harness/task-system/tests/test_delivery.js
  - harness/task-system/tests/test_session_handoff.js
  - harness/task-system/tests/queue-fixture.js
  - Reports/p13.txt
created: 2026-12-14
---
# Recover a committed result without duplicating it

## In plain English

A worker can stop after saving work but before hearing that it arrived. Let another reader check what happened. Preserve a peer edit and keep the next review unclaimed.

Two local retries found one commit. A clean reader recovered eight facts. Review remained unclaimed and the peer edit and ignored file stayed out of the delivery. The retries checked for an existing result. No automatic publishing or arbitrary crash recovery was tested.

## Goal

Test interruption and reconstruction from the delivered files without chat.

Adopt if: Exactly one durable result. Zero duplicate effects, private files, lost edits, early claims or false passes. All eight facts match. Require a recovered missing fact or fewer recovery actions before keeping a change.

## Plan

1. Compare fixed dev with one recovery change. Stop immediately before commit and after commit before acknowledgement. Supply a peer edit, an ignored private file, a stale result, one failed check and a pending review.
2. Run `node --test study/handoff.test.cjs harness/task-system/tests/test_delivery.js harness/task-system/tests/test_session_handoff.js`. Retry twice on disposable local references. Inspect `git log --oneline --all` and the delivered files in a new checkout.
3. Ask the independent checker for owner, latest instruction, decision, timing, failed or pending check, proof, limits and next authorized step. Count repeated reads and recovery actions.

Estimate: 45 min offline.

## Files

- Reports/p13.txt (+41 -0, 41 lines)
- study/handoff.test.cjs (+50 -0, 50 lines)

## Checked

- `node --test study/handoff.test.cjs harness/task-system/tests/test_delivery.js harness/task-system/tests/test_session_handoff.js -> all checks passed with stable input hashes. See Reports/p13.txt for named results.`
- verdict: measured (adopt if: Exactly one durable result. Zero duplicate effects, private files, lost edits, early claims or false passes. All eight facts match. Require a recovered missing fact or fewer recovery actions before keeping a change.); result Reports/p13.txt sha256 a15f71e09fb7; row in docs/tasks/results.jsonl. Commit Reports/p13.txt with the work: an item that needs this result starts once it is committed
- cost: 1 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: study/handoff.test.cjs::a cold reader after two lost acknowledgements sees one result, a peer edit and an unclaimed review
- new duplicate blocks: 0
- complexity share (functions over 10): 0 (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 649 words
- repo structure, begin → now: code files 422 → 423; lines 56,989 → 57,039; median length 89; 90th percentile length 275; over 400 lines 25; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,775; internal imports 537 → 538; import cycles 3; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/tests/queue-fixture.js (by 28 files)

## Left over

The retries checked for an existing result. No automatic publishing or arbitrary crash recovery was tested.
