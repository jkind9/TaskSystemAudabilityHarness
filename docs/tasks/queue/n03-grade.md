---
verdict: adopted
session: 01a27174-790a-7123-9d0b-62652fc94ee5
task: 02
id: n03-grade
title: Make the grader distinguish delivery from claims
status: done
rank: 3
waits_on: n02-meter
adopt_if: All true and false controls classified with separate delivery and evidence scores.
changed_by: 01a2713d-23b4-7ed2-a7d2-dac540cdddb1
---
# Make the grader distinguish delivery from claims

## Goal

Recreate test totals mistaken for ratings, archived success, inherited code and false citations. Grade the promised surface. Preserve old grades.

## Plan

1. Use ../../docs/harness-investigation/next-stage.md, item n03-grade. Allow 25 minutes. 2. Work offline here only and add the discriminating control. 3. Check with node --test study/grade.test.cjs plus the new regression. Record outcome and limits.
