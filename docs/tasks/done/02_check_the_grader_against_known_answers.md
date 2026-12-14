---
id: "02"
title: Check the grader against known answers
status: done
session: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
item: p03-grade
files:
  - study/grade.cjs
  - study/grade.test.cjs
  - study/contracts.md
  - study/key.json
created: 2026-12-14
---
# Check the grader against known answers

## In plain English

A passing test count can hide a missing delivery. Check the files, what a new reader received and what that reader can prove. Give each a separate result.

All 13 grading controls matched the sealed answers under both labels. A 5/5 test count left ratings at 3 and 4. Broken, missing and inaccessible proof remained distinct. These are scripted acceptance claims. Free text and reader comprehension need independent assessment.

## Goal

Calibrate independent scoring for two ordinary and two queue contracts before comparing variants.

Adopt if: Every positive and negative control matches the independent key. No scores change with labels. No grade is inferred from test counts, inherited work or fluent wording.

## Plan

1. Freeze both callers, a change to only one caller, two paused checks and an interrupted handover. Specify preservation, delivery, explanation and evidence obligations per case before the trial.
2. Run `node --test study/grade.test.cjs`. Check archived success, an inherited file, missing delivery, a wrong line, a correct alternative, false fluent prose and a 5/5 test count paired with a lower quality score.
3. Compare with a sealed answer key using a fresh checkout. Score missing, wrong, inaccessible and inapplicable evidence separately. Verify the same case under exchanged labels.

Estimate: 35 min offline.

## Files

- study/grade.cjs (+19 -0, 19 lines)
- study/grade.test.cjs (+57 -0, 57 lines)
- study/key.json (+15 -0, 15 lines)

## Checked

- `node --test --test-concurrency=2 --test-reporter=spec study/grade.test.cjs -> exit 0`
- verdict: adopted (adopt if: Every positive and negative control matches the independent key. No scores change with labels. No grade is inferred from test counts, inherited work or fluent wording.); result docs/tasks/checks/02.json sha256 cddce6d56644; row in docs/tasks/results.jsonl. Commit docs/tasks/checks/02.json with the work: an item that needs this result starts once it is committed
- cost: 1 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: study/grade.test.cjs::fresh reader matches the sealed key in both label orders
- new duplicate blocks: 0
- complexity share (functions over 10): 1 (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 197 words
- repo structure, begin → now: code files 407 → 409; lines 56,414 → 56,490; median length 91 → 90; 90th percentile length 282; over 400 lines 25; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,757; internal imports 524 → 525; import cycles 3; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/lean-board.js (by 24 files)

## Left over

These are scripted acceptance claims. Free text and reader comprehension need independent assessment.
