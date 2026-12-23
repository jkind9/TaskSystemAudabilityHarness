---
verdict: inconclusive
session: c5624bcd-7707-444d-99ee-e1f6bb7476bf
task: 161
id: final-reader
title: Final: score the reports and prepare the owner's six
status: done
rank: 11
waits_on: final-analysis:result
adopt_if: After subtracting the control, next scores at least 30 points above fa2be3b with the open reader.
changed_by: c5624bcd-7707-444d-99ee-e1f6bb7476bf
---
# Final: score the reports and prepare the owner's six

## Goal

Measure plain English on live reports, by model and by a person. At most 0.5 million tokens.

## Plan

1. Read the 12 final reports twice with the open reader. 2. Pick six at random with a fixed seed: two each from fixed dev, fa2be3b and next. Remove build names and paths. Mix the order. 3. For each result ask, in the owner's own words: what was found, would you use it, what is the main limit, what would you do next? Write the sheet to docs/harness-investigation/next-version/owner-reading.md. Keep the key in private/discern/next-reading-key.json and do not link to it. 4. Write docs/harness-investigation/next-version/final-reader.md without naming which report is which.
