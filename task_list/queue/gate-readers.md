---
id: gate-readers
title: Have models read the eight hidden pairs
status: queued
rank: 140
waits_on: later-work:adopted, gate-audit:result
adopt_if: The readers pick the sound report in at least 90% of planted pairs. All eight choices and every vote are saved. Report the result as a model preference. If the readers miss 90% the reading is inconclusive.
changed_by: 29b0edf4-2108-437c-bd8f-9aa97040d8f5
---
# Have models read the eight hidden pairs

## Goal

Fill the reading page with blind model choices, since the owner will not read it.

## Launch hold

The [meter preflight](../../docs/harness-investigation/build/meter-preflight.md) found that the pinned runner collects 16 votes per pair in total, eight per model. It pools calibration scores and gives calibration and reading separate caps. The plan requires at least 16 votes per model per pair, separate calibration by reader type and one confirmed allowance across both stages. Before spending, reconcile the differences and prove offline that the schedule, calibration thresholds and shared balance hold across restarts, including failed votes. Preserve the frozen rules and historical model settings.

## Plan

1. Require a committed passing audit and intact blind page. Hold on an inconclusive result or disclosed identity. Never open the key or scores. 2. Verify reader isolation, allowance and billing before calibration. Require at least 90% correct per reader type on planted faults before showing the page. 3. Give each pair to fresh Haiku and Luna readers at least 16 times each in balanced order. Ask which report leads to the right next action with its limits intact. 4. Write the majority choice on each Choice line and tie when the two orders disagree. Save every vote.
