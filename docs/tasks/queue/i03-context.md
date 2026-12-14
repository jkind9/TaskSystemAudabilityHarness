---
verdict: adopted
session: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
task: 26
id: i03-context
title: Deliver the right guidance when work changes
status: done
rank: 3
waits_on: i02-english
adopt_if: No repeat on unchanged tool calls. Show relevant purpose, verification and current limits after recovery. No leak to another worker.
changed_by: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
---
# Deliver the right guidance when work changes

## In plain English

After a restart the worker may miss the reason for a change. Load only the active task and the current instructions. Repeat the check after a correction or interruption.

The first ordinary reminder used 188 bytes and the next used zero. The hook restored the task purpose and the exact owner request after compaction. A lost write retried and another session received nothing. The hook confirms a completed write only. Client delivery and token costs remain unmeasured.

## Goal

Make the existing hooks deliver task-specific coding guidance and recover the latest decision.

## Plan

1. Compare first read, unchanged repeat, failed write, owner change and compaction. Check isolation, caps, holds and opt-out.
2. Run `node --test harness/task-system/tests/test_candidate_context.js harness/task-system/tests/test_board_context.js harness/task-system/tests/test_fast_scenarios.js` and related checks. Compare against the unchanged baseline.
3. Save the evidence and commit locally.
