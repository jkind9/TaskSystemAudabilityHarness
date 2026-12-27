---
id: gate-coding
title: Compare coding with dev
status: queued
rank: 39
waits_on: gate-setup:adopted
adopt_if: The coding rules in rules.json. Fewer than eight graded problems is inconclusive.
changed_by: 37a3a83d-4ef6-4831-b89b-66890df56f4c
---
# Compare coding with dev

## Goal

Compare coding with dev

## Plan

1. Run the eight unseen problems once per build, with the approved 55 million token launch threshold. 2. Retry invalid grades once. Keep both attempts. 3. Report code style with the checks passed.
