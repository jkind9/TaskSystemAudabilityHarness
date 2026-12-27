---
id: "212"
title: Find the report wording that readers understand best
usage_receipt: 736dc81bc78bd743cfe2f3a2ef512dd130d011c8e145018809c775afad3a87ee
status: done
session: 632b3925-1f18-4ede-a963-fe4262ae8520
item: style-pilot
files:
  - tools/redesign/9-style/**
  - docs/harness-investigation/build/style-pilot.md
created: 2026-12-27
---
# Find the report wording that readers understand best

## Goal

Choose the report wording by reader accuracy and token cost, using new cases and Haiku and Luna.

Adopt if: Keep a wording only if readers score higher with no more wrong actions or lost limits, on a paired test across the 12 cases, and the build stays within 60% of dev's text. An unclear result keeps the build as it is.

## Plan

1. Follow the pilot in docs/harness-investigation/redesign/plain-english-review.md. 2. Write 12 new cases covering success, failure, missing evidence and conflicting results. Seal the facts, questions and scoring first. 3. Compare the build as it is, the 76-token instruction, that instruction plus one example, and the plain-language style. 4. Haiku writes each report. Fresh Haiku and Luna readers answer what happened, which number supports it, what could be wrong and what to do next. Read each report at least 16 times in balanced order. 5. A script marks answers against the sealed facts. Count lost limits, wrong actions, unsupported claims and total tokens. 6. Put the winner in private/redesign-build as one commit and run the step checks.

## Files

- PROJECT_PLAN.md (+15 -0, 153 lines)
- docs/harness-investigation/build/style-pilot.md (+45 -0, 45 lines)
- tools/redesign/9-style/cases.cjs (+154 -0, 154 lines)
- tools/redesign/9-style/pilot.cjs (+140 -0, 140 lines)
- tools/redesign/9-style/score.cjs (+64 -0, 64 lines)
- tools/redesign/9-style/score.test.cjs (+40 -0, 40 lines)

## Checked

- `node tools/redesign/9-style/pilot.cjs run 8 -> 136 of 136 readings; no wording beat the current one (changes of -1.6, -2.5 and -0.3 points)`
- verdict: not-adopted (adopt if: Keep a wording only if readers score higher with no more wrong actions or lost limits, on a paired test across the 12 cases, and the build stays within 60% of dev's text. An unclear result keeps the build as it is.); result docs/harness-investigation/build/style-pilot.md sha256 8783e2025fbc; row in task_list/results.jsonl. Commit docs/harness-investigation/build/style-pilot.md with the work: an item that needs this result starts once it is committed
- cost: 14 min from begin to finish; Claude tokens priced as 2,145,353 input tokens (input ×1: 60; cache write ×1.25: 86,516, ×2: 97,496; cache read ×0.1: 13,833,356; output ×5: 91,764); 1 session
- tests the diff adds: tools/redesign/9-style/score.test.cjs::a perfect reader gets every mark, a silent one none, and the harmful action counts as wrong, tools/redesign/9-style/score.test.cjs::every report is read 16 times, half by each model, and no reader sees a case twice, tools/redesign/9-style/score.test.cjs::a wording is kept only for a clear gain without more wrong actions or lost limits
- new duplicate blocks: 0
- complexity share (functions over 10): 0 (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 550 words
- repo structure, begin → now: code files 302 → 306; lines 46,092 → 46,514; median length 100; 90th percentile length 309; over 400 lines 24; over 800 lines 4; deepest folder level 5; lines in repeated 6-line blocks 1,214; internal imports 364 → 373; import cycles 1; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)

## Left over

Two of the four questions reached 100% for every wording, so harder cases could still show a difference. All readers were models.
