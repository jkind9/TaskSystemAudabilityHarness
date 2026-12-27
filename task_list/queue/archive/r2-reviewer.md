---
verdict: not-adopted
session: c5624bcd-7707-444d-99ee-e1f6bb7476bf
task: 165
id: r2-reviewer
title: Round 2: try a separate reviewer on saved answers
status: done
rank: 16
waits_on: r2-reader
adopt_if: It flags at least 7 of 12 weak answers and at most 2 of 12 good ones.
changed_by: c5624bcd-7707-444d-99ee-e1f6bb7476bf
---
# Round 2: try a separate reviewer on saved answers

## Goal

Learn whether a fresh reviewer spots weak answers. At most 2.5 million tokens.

## Plan

1. Pick 12 weak and 12 good saved answers by a fixed seed, leaving out the disputed ones. 2. Give a fresh Luna the request, the data and the answer, without the reasoning, the score or the balance. Ask for one verdict and why. 3. Write docs/harness-investigation/next-version/r2-reviewer.md.
