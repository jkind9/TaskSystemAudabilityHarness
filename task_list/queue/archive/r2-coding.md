---
verdict: inconclusive
session: c5624bcd-7707-444d-99ee-e1f6bb7476bf
task: 166
id: r2-coding
title: Round 2: finish the four coding sessions
status: done
rank: 17
waits_on: r2-reviewer
adopt_if: Against fa2be3b: checks passed at most 5 points lower, repeated lines and tangled code no higher, tokens at most 15 percent higher. An unfinished or ungraded run is inconclusive.
changed_by: c5624bcd-7707-444d-99ee-e1f6bb7476bf
---
# Round 2: finish the four coding sessions

## Goal

Check that the new build does not write worse code. At most 10 million tokens.

## Plan

1. Resume next-final-coding with a higher cap, one session at a time. 2. Grade with Docker, then stop Docker. 3. Report each problem separately in docs/harness-investigation/next-version/r2-coding.md.
