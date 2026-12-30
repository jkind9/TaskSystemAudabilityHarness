---
verdict: not-adopted
session: 632b3925-1f18-4ede-a963-fe4262ae8520
task: 212
id: style-pilot
title: Find the report wording that readers understand best
status: done
rank: 19
waits_on: 
adopt_if: Keep a wording only if readers score higher with no more wrong actions or lost limits, on a paired test across the 12 cases, and the build stays within 60% of dev's text. An unclear result keeps the build as it is.
changed_by: 29b0edf4-2108-437c-bd8f-9aa97040d8f5
---
# Find the report wording that readers understand best

## Goal

Choose the report wording by reader accuracy and token cost, using new cases and Haiku and Luna.

## Plan

1. Follow the pilot in docs/harness-investigation/redesign/plain-english-review.md. 2. Write 12 new cases covering success, failure, missing evidence and conflicting results. Seal the facts, questions and scoring first. 3. Compare the build as it is, the 76-token instruction, that instruction plus one example, and the plain-language style. 4. Haiku writes each report. Fresh Haiku and Luna readers answer what happened, which number supports it, what could be wrong and what to do next. Read each report at least 16 times in balanced order. 5. A script marks answers against the sealed facts. Count lost limits, wrong actions, unsupported claims and total tokens. 6. Put the winner in private/redesign-build as one commit and run the step checks.
