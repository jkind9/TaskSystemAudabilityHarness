---
id: clarity-measures
title: Measure clarity of words and code and how well work can be traced
status: queued
rank: 6.915
waits_on: trial-run:adopted
adopt_if: Each measure separates a known good example from a planted bad one on all three sides without knowing the side. None uses an OpenAI model. None can be passed by writing more. No combined score. A fresh checker agrees.
changed_by: 458865af-8c39-43a9-8888-fd00ede82cb0
---
# Measure clarity of words and code and how well work can be traced

## Goal

Can we tell, without liking one side, whose words, code and records are easier to follow?

## Plan

1. Start from what exists: tools/discern/audit.cjs, reader.cjs, reader-open.cjs, the code figures in coding.cjs and docs/harness-investigation/build/style-pilot.md. The readers use GPT-6 Luna. Move them to Claude Sonnet 5.6 or Haiku 5.5, with the same metering and shared budget. 2. Clear English: a fresh reader sees only the closing report, without the side. It says what was done, what was checked, what is uncertain and what to do next. Mark its answers against the facts. Add a script count of long sentences, undefined terms and stock phrases. Length earns nothing. 3. Clear code: a fresh session makes one more change to each finished program. Count what broke, the turns and the tokens. Show tangled functions, repeated lines and size beside it. Never use size alone. 4. Traceability: a fresh reader gets the folder and its Git history, not the conversation. It must find why a choice was made, which command proved the result, whether that proof came after the last edit, and what was left undone. Stock may use its commits and notes. Say plainly where a question suits our records better. 5. Look into this first: in the trial, audit.cjs found that the check named in the record never matched a command that ran, 0 of 3 for dev and 0 of 2 for the candidate on Haiku, and 1 of 1 for both on Sonnet. Find out whether the records or the audit script are wrong. If it is the records, that is a harness fault, so queue it before the freeze. 6. Time: minutes from start to accepted result, with the same number of sessions side by side. Show harness time apart from model time. 7. Test each measure with good, vague and false examples before any run. 8. No model calls in this item. Give the expected tokens for the readers.
