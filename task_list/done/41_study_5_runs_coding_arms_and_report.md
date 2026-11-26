---
id: "41"
title: Study 5: runs, coding arms and report
status: done
session: f37ac1f5-564a-4401-b857-ceba954f01d9
files:
  - follow-up/study-005/e2e/make-protocol.cjs
  - follow-up/study-005/protocol.json
  - follow-up/study-005/README.md
  - docs/study-5.md
  - STUDY-5-PLAN.md
  - FINDINGS.md
  - README.md
created: 2026-11-25
---
# Study 5: runs, coding arms and report

## Goal

Three rounds of A, B and C, the coding arms and the language review, scored and reported with the adoption decision

## Plan

1. Fix the kickoff so items are taken through the brief; keep the pilot. 2. Run the rounds and the coding arms. 3. Blind language review. 4. Write docs/study-5.md, update FINDINGS and README.

## Files

- follow-up/study-005/e2e/make-protocol.cjs (+1 -1, 39 lines)
- follow-up/study-005/protocol.json (+1 -1, 5 lines)

## Checked

- `node follow-up/study-005/e2e/make-protocol.cjs follow-up/study-005/protocol.json -> sha256 c736ab4d; the campaign's restarted first lane began from it (git log in final/r01-A shows the 'owner goal' commit); pilot runs kept in study5/r01-A and study5/pilot`
- cost: 5 min from begin to finish; Claude tokens priced as 701,745 input tokens (input ×1: 20; cache write ×1.25: 0, ×2: 25,232; cache read ×0.1: 5,348,814; output ×5: 23,276); 1 session
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 113 words
- repo structure, begin → now: code files 312; lines 45,706; median length 92; 90th percentile length 309; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,691; internal imports 315; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (52 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

The three rounds, the coding arms, the language review and docs/study-5.md. The queue session page and planning state are a separate request.
