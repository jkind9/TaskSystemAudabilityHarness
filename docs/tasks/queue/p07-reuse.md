---
verdict: adopted
session: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
task: 06
id: p07-reuse
title: Avoid repeating unchanged board text
status: done
rank: 7
waits_on: p06-matrix:result
adopt_if: Zero repeated board bytes on unchanged incremental reads. Every change arrives once per reader after acknowledgement. No missed hold or suppressed recovery. A requested full read remains complete.
changed_by: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
---
# Avoid repeating unchanged board text

## In plain English

Readers should see a correction once and still have access to the whole record. Repeat the same request and then change a single rule. Make sure a failed delivery can be retried.

The fixed status can consume a message that never reaches the reader. The simulated receiver retries before acknowledging. Both readers received the correction and zero repeated bytes. The receiver is a local prototype with fixed fields. Real host acknowledgements remain unproved.

## Goal

Measure what a reader receives on an unchanged status check and after one update.

## Plan

1. Use fixed dev and a single change to repeat suppression. Replay two readers, an unchanged board, a correction, a pause and a lost acknowledgement. Include an explicit full refresh.
2. Run `node --test study/reuse.test.cjs harness/task-system/tests/test_session_page_changes.js`. Distinguish an attempted write from a confirmed read. Repeat a failed delivery before advancing the cursor.
3. Compare bytes for unchanged sections and total retrieval, update counts per reader and final facts against the complete board.

Estimate: 30 min offline.
