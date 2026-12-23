---
verdict: inconclusive
session: c5624bcd-7707-444d-99ee-e1f6bb7476bf
task: 162
id: next-reviewer
title: Trial: a separate reviewer on saved answers
status: done
rank: 13
waits_on: final-coding,final-reader
adopt_if: It flags at least 7 of the 12 weak answers and at most 2 of the 12 good ones. Adopted means worth building later. Otherwise drop the idea.
changed_by: c5624bcd-7707-444d-99ee-e1f6bb7476bf
---
# Trial: a separate reviewer on saved answers

## Goal

Learn whether a fresh reviewer spots weak answers, before anyone builds one. Uses only what is left of the 40 million.

## Plan

1. Work out the tokens left. If under 1 million, close as inconclusive. 2. Pick 12 weak and 12 good saved answers by a fixed seed. Leave out the disputed ones in section 4 of review-2026-12-23.md. 3. Give a fresh Luna the request, the data and the answer, without the reasoning, the score or the balance of good and weak. Ask for one verdict: rely on it or not, and why. 4. Set the runner cap 0.5 million below what is left. Write docs/harness-investigation/next-version/next-reviewer.md. This does not change the frozen build.
