---
id: i02-english
title: Make the handover explain outcomes and limits
status: queued
rank: 2
waits_on: i01-proof
adopt_if: Both modes retain the material failure, reason, limitation and next step. A successful check alone never certifies delivery.
changed_by: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
---
# Make the handover explain outcomes and limits

## In plain English

A later success can hide an earlier failure. Carry the failed check and a safe next step into the saved explanation and the answer the worker sees.

## Goal

Use observed checks in the plain explanation for both modes without inventing an outcome.

## Plan

1. Compare before and after on mixed outcomes, omitted summaries and retries. Preserve the original purpose, owner wording, evidence and a single section.
2. Run `node --test harness/task-system/tests/test_candidate_english.js harness/task-system/tests/test_plain_english.js` and related checks. Compare against the unchanged baseline.
3. Save the evidence and commit locally.
