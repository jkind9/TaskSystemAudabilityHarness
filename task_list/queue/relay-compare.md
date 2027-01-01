---
id: relay-compare
title: Compare the four sides on six-day work
status: queued
rank: 7.5
waits_on: relay-test:adopted
adopt_if: Every session is accounted for. The score of each side is given with its range, faults and tokens. A fresh checker recounts them.
changed_by: 458865af-8c39-43a9-8888-fd00ede82cb0
---
# Compare the four sides on six-day work

## Goal

Show where the candidate scores against plain Claude, the page and dev on long work

## Plan

1. Follow docs/harness-investigation/build/relay.md. 2. Six projects and four sides, within 150 million tokens. 3. Mark, read and report. Six projects decide nothing about shipping.
