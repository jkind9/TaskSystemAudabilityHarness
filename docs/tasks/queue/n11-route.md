---
verdict: adopted
session: 01a27174-790a-7123-9d0b-62652fc94ee5
task: 10
id: n11-route
title: Select eligible models using remaining allowances
status: done
rank: 11
waits_on: n10-publish
adopt_if: Quality and permissions win. No unauthorized fallback, quota double count or invented allowance.
changed_by: 01a2713d-23b4-7ed2-a7d2-dac540cdddb1
---
# Select eligible models using remaining allowances

## Goal

Build a disabled-by-default offline selector. Replay account windows, stale data, shared reservations and pinned roles. Explain every route and refusal.

## Plan

1. Use ../../docs/harness-investigation/next-stage.md, item n11-route. Allow 30 minutes. 2. Work offline here only and add the discriminating control. 3. Check with node --test study/route.test.cjs plus the new regression. Record outcome and limits.
