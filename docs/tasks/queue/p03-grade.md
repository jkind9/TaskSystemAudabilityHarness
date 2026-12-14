---
verdict: adopted
session: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
task: 02
id: p03-grade
title: Check the grader against known answers
status: done
rank: 3
waits_on: p02-meter:adopted
adopt_if: Every positive and negative control matches the independent key. No scores change with labels. No grade is inferred from test counts, inherited work or fluent wording.
changed_by: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
---
# Check the grader against known answers

## In plain English

A passing test count can hide a missing delivery. Check the files, what a new reader received and what that reader can prove. Give each a separate result.

All 13 grading controls matched the sealed answers under both labels. A 5/5 test count left ratings at 3 and 4. Broken, missing and inaccessible proof remained distinct. These are scripted acceptance claims. Free text and reader comprehension need independent assessment.

## Goal

Calibrate independent scoring for two ordinary and two queue contracts before comparing variants.

## Plan

1. Freeze both callers, a change to only one caller, two paused checks and an interrupted handover. Specify preservation, delivery, explanation and evidence obligations per case before the trial.
2. Run `node --test study/grade.test.cjs`. Check archived success, an inherited file, missing delivery, a wrong line, a correct alternative, false fluent prose and a 5/5 test count paired with a lower quality score.
3. Compare with a sealed answer key using a fresh checkout. Score missing, wrong, inaccessible and inapplicable evidence separately. Verify the same case under exchanged labels.

Estimate: 35 min offline.
