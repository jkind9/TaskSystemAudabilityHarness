---
id: "06"
title: Avoid repeating unchanged board text
status: done
session: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
item: p07-reuse
files:
  - study/reuse.test.cjs
  - study/reuse.cjs
  - harness/task-system/session-page.js
  - harness/task-system/tests/test_session_page_changes.js
created: 2026-12-14
---
# Avoid repeating unchanged board text

## In plain English

Readers should see a correction once and still have access to the whole record. Repeat the same request and then change a single rule. Make sure a failed delivery can be retried.

The fixed status can consume a message that never reaches the reader. The simulated receiver retries before acknowledging. Both readers received the correction and zero repeated bytes. The receiver is a local prototype with fixed fields. Real host acknowledgements remain unproved.

## Goal

Measure what a reader receives on an unchanged status check and after one update.

Adopt if: Zero repeated board bytes on unchanged incremental reads. Every change arrives once per reader after acknowledgement. No missed hold or suppressed recovery. A requested full read remains complete.

## Plan

1. Use fixed dev and a single change to repeat suppression. Replay two readers, an unchanged board, a correction, a pause and a lost acknowledgement. Include an explicit full refresh.
2. Run `node --test study/reuse.test.cjs harness/task-system/tests/test_session_page_changes.js`. Distinguish an attempted write from a confirmed read. Repeat a failed delivery before advancing the cursor.
3. Compare bytes for unchanged sections and total retrieval, update counts per reader and final facts against the complete board.

Estimate: 30 min offline.

## Files

- study/reuse.cjs (+11 -0, 11 lines)
- study/reuse.test.cjs (+40 -0, 40 lines)

## Checked

- `node --test --test-concurrency=2 --test-reporter=spec study/reuse.test.cjs harness/task-system/tests/test_session_page_changes.js -> exit 0`
- verdict: adopted (adopt if: Zero repeated board bytes on unchanged incremental reads. Every change arrives once per reader after acknowledgement. No missed hold or suppressed recovery. A requested full read remains complete.); result docs/tasks/checks/06.json sha256 a489ebd62f6c; row in docs/tasks/results.jsonl. Commit docs/tasks/checks/06.json with the work: an item that needs this result starts once it is committed
- cost: 1 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: study/reuse.test.cjs::the original status advances before delivery to the receiver, study/reuse.test.cjs::two readers retry a lost correction before acknowledging, with a complete full refresh
- new duplicate blocks: 0
- complexity share (functions over 10): 0 (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 193 words
- repo structure, begin → now: code files 414 → 416; lines 56,751 → 56,802; median length 89; 90th percentile length 279; over 400 lines 25; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,763; internal imports 530 → 532; import cycles 3; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/lean-board.js (by 25 files)

## Left over

The receiver is a local prototype with fixed fields. Real host acknowledgements remain unproved.
