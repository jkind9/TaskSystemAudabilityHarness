---
id: "38"
title: Study 5: runner protocol option, whole-run scorer and measurement tools
status: done
session: f37ac1f5-564a-4401-b857-ceba954f01d9
files:
  - follow-up/study-004/e2e/run4.cjs
  - follow-up/study-005/e2e/make-protocol.cjs
  - follow-up/study-005/e2e/score5.cjs
  - follow-up/study-005/e2e/score5.test.cjs
  - follow-up/study-005/e2e/composition.cjs
  - follow-up/study-005/e2e/campaign.cjs
  - follow-up/study-005/e2e/brief-perf.cjs
created: 2026-11-25
---
# Study 5: runner protocol option, whole-run scorer and measurement tools

## Goal

One protocol for three arms, and a per-item scorer that prices the whole run from the CLI ledger

## Plan

1. run4.cjs --protocol and --tools. 2. make-protocol.cjs writes the pinned goal and kickoff. 3. score5.cjs joins verdict, reference, committed blob and cause per item and prices the run. 4. composition.cjs lists what fills the first request. 5. brief-perf.cjs times the brief. 6. campaign.cjs runs the rounds.

## Files

- STUDY-5-PLAN.md (+1 -0, 302 lines)
- follow-up/study-004/e2e/run4.cjs (+19 -6, 186 lines)
- follow-up/study-005/e2e/brief-perf.cjs (+58 -0, 58 lines)
- follow-up/study-005/e2e/campaign.cjs (+68 -0, 68 lines)
- follow-up/study-005/e2e/composition.cjs (+61 -0, 61 lines)
- follow-up/study-005/e2e/make-protocol.cjs (+39 -0, 39 lines)
- follow-up/study-005/e2e/score5.cjs (+169 -0, 169 lines)
- follow-up/study-005/e2e/score5.test.cjs (+70 -0, 70 lines)
- follow-up/study-005/protocol.json (+5 -0, 5 lines)

## Checked

- `node --test follow-up/study-005/e2e/score5.test.cjs -> 6 passed; node follow-up/study-005/e2e/score5.cjs on the archived harness-3 run -> 11 verified, ledger priced 2.69M; brief-perf over 1 to 500 rows -> repeated notes 63% (100 rows) and 74% (500 rows) smaller, distinct +14 bytes, p95 latency within 5 ms`
- cost: 10 min from begin to finish; Claude tokens priced as 1,479,689 input tokens (input ×1: 54; cache write ×1.25: 0, ×2: 78,895; cache read ×0.1: 10,663,699; output ×5: 51,095); 1 session
- new duplicate blocks: 0
- complexity share (functions over 10): 0.57 (was 0.62)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 147 words
- repo structure, begin → now: code files 302 → 308; lines 44,735 → 45,213; median length 94 → 92; 90th percentile length 313; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,691; internal imports 305 → 311; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (52 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

Run the three arms and score them; add the coding check; write the report
