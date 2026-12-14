---
verdict: adopted
session: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
task: 04
id: p05-guide
title: Load just the procedure a task needs
status: done
rank: 5
waits_on: p04-logs:result
adopt_if: Every required fact remains reachable. All stale references resolve to the correct version or visibly block. No obsolete direction wins. Fewer bytes reach the receiver including all lookups.
changed_by: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
---
# Load just the procedure a task needs

## In plain English

Workers can spend time rereading instructions for other jobs. Keep the rules that always apply in view. Check that a moved or outdated paragraph cannot mislead the worker.

The requested procedure and permanent rules reached the local reader. A moved section worked. A stale or ambiguous one stopped the lookup. Only the local receiver was measured. Native delivery and tokens remain unknown.

## Goal

Isolate on-demand guidance using full logs on fixed dev.

## Plan

1. Compare the full procedure with named sections. Keep current owner limits, privacy, ownership, safety, preservation, plain writing and honest reporting identical. Keep rare examples available locally.
2. Run `node --test study/guide.test.cjs harness/task-system/tests/test_instruction_load.js`. Move a section, rename a helper and quote an obsolete instruction. Test fresh, stale and missing references.
3. Record every fetched section, byte and retry. Use the local receiver to check what arrived. Record actual client acceptance as unmeasured.

Estimate: 35 min offline.
