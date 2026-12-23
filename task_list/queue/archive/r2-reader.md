---
verdict: not-adopted
session: c5624bcd-7707-444d-99ee-e1f6bb7476bf
task: 163
id: r2-reader
title: Round 2: score the ten live reports with the model reader
status: done
rank: 15
waits_on: 
adopt_if: After subtracting the control, 1c82b25 scores at least 30 points above fa2be3b.
changed_by: c5624bcd-7707-444d-99ee-e1f6bb7476bf
---
# Round 2: score the ten live reports with the model reader

## Goal

Finish the plain-English test. At most 0.5 million tokens.

## Plan

1. Run node tools/discern/reader-open.cjs private/discern/campaigns/next-final 2 0.5. 2. Write docs/harness-investigation/next-version/r2-reader.md. Leave out anything that tells the owner which of the six reports is which.
