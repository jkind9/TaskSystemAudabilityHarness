---
verdict: inconclusive
session: c5624bcd-7707-444d-99ee-e1f6bb7476bf
task: 160
id: final-coding
title: Final: two unseen coding problems, three set-ups
status: done
rank: 10
waits_on: final-setup:adopted,final-analysis
adopt_if: Against fa2be3b: checks passed at most 5 points lower, repeated lines and tangled code no higher, tokens at most 15 percent higher. An unfinished or ungraded run is inconclusive.
changed_by: c5624bcd-7707-444d-99ee-e1f6bb7476bf
---
# Final: two unseen coding problems, three set-ups

## Goal

Check that next does not write worse code. At most 6 million tokens.

## Plan

1. Add up tokens used so far. 2. Run node tools/discern/coding.cjs run --name next-final-coding --width 3 --cap 5 --problems <the two chosen> --arms stock,fa2be3b,<frozen commit>. 3. When all workers have stopped, start Docker, run node tools/discern/coding.cjs grade next-final-coding, then stop Docker. 4. Report each problem separately. Write docs/harness-investigation/next-version/final-coding.md.
