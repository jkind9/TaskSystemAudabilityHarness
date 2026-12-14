---
verdict: adopted
session: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
task: 03
id: p04-logs
title: Shorten tool output and keep the full result available
status: done
rank: 4
waits_on: p03-grade:adopted
adopt_if: All required facts and failures match full logs. Every valid reference opens and every stale or unavailable one is flagged. Total bytes including retrieval fall without lost evidence. This only qualifies a variant for further testing.
changed_by: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
---
# Shorten tool output and keep the full result available

## In plain English

The decisive failure may be near the end of a long log. Put it in the short reply and let the reader check the full record. Change the record and make sure the reader gets a warning.

Four structured records fell from 55,434 to 1,225 bytes, or 28,324 with both failures opened. Fresh Windows reads initially failed. The corrected view passed. Opening every full record costs 56,659 bytes. Unstructured logs pass through. Tokens and cost remain unknown.

## Goal

Compare full and short logs with identical full instructions. This is the first product experiment.

## Plan

1. Replay success, omission, early error, late failure, changed digest and unavailable evidence. Keep the command, revision, exit, counts, omissions and local reference. For failures include the first meaningful location and expected and actual values.
2. Run `node --test study/logs.test.cjs harness/task-system/tests/test_result_capture.js` on fixed dev, the isolated change and a deliberately truncated preview. Have a clean reader reopen the evidence by hash.
3. Measure total returned bytes including lookups for each of the four work cases, time and recovery steps. Record missing tokens as unknown. Repeat the original controls and stop at the approved scope.

Estimate: 45 min offline.
