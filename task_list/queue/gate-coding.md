---
id: gate-coding
title: Compare coding with dev
status: queued
rank: 139
waits_on: later-work:adopted, gate-setup:adopted, coding-grader
adopt_if: The coding rules in rules.json. Fewer than eight graded problems is inconclusive.
changed_by: 37a3a83d-4ef6-4831-b89b-66890df56f4c
---
# Compare coding with dev

## Goal

Compare coding with dev on the eight reserved problems.

## Plan

1. Read the coding-grader result. If no safe grader exists, finish this item inconclusive and say coding is unmeasured. 2. Otherwise run the eight problems once per build on Haiku with the cap verified by practice-again and saved in the freeze. 3. Retry invalid grades once. Keep both attempts. 4. Report code style with the checks passed.
