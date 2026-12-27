---
id: gate-readers
title: Have models read the eight hidden pairs
status: queued
rank: 40
waits_on: gate-audit:result
adopt_if: The readers pick the sound report in at least 90% of planted pairs. All eight choices and every vote are saved. Report the result as a model preference. If the readers miss 90% the reading is inconclusive.
changed_by: 29b0edf4-2108-437c-bd8f-9aa97040d8f5
---
# Have models read the eight hidden pairs

## Goal

Fill the reading page with blind model choices, since the owner will not read it.

## Plan

1. Use only the page from gate-audit. Never open its key or the scores. 2. Before reading it, test the readers on pairs with a planted fault, such as a missing limit or a wrong next action. 3. Give each pair to fresh Haiku and Luna readers at least 16 times in balanced order. Ask which report leads to the right next action with its limits intact. 4. Write the majority choice on each Choice line and tie when the two orders disagree. Save every vote.
