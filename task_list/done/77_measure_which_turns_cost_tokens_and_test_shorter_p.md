---
id: "77"
title: Measure which turns cost tokens and test shorter-prompt and fewer-bookkeeping treatments
status: done
session: a5285b45-0ae2-4290-beeb-a8cdcb7cf604
files:
  - follow-up/turn-economics/attribute.cjs
  - follow-up/turn-economics/attribute.test.cjs
  - follow-up/turn-economics/README.md
  - follow-up/turn-economics/results.json
  - follow-up/turn-economics/summarise.cjs
  - follow-up/turn-economics/summarise.test.cjs
  - follow-up/turn-economics/batch-replay.cjs
  - follow-up/turn-economics/batch-replay.json
  - follow-up/turn-economics/pilot.json
  - follow-up/turn-economics/treatments/short/AGENTS.md
  - follow-up/turn-economics/treatments/fewer/AGENTS.md
created: 2026-11-29
---
# Measure which turns cost tokens and test shorter-prompt and fewer-bookkeeping treatments

## Goal

Split all-role raw tokens by bookkeeping, planning, implementation and verification turns, and test whether a shorter prompt or fewer bookkeeping turns keep hidden-test results and handovers while using fewer tokens

## Plan

1. Classify every request in the Study 6 and Study 8 transcripts and attribute raw tokens. 2. Estimate each treatment's ceiling offline. 3. Build the two treatments in disposable homes without touching the installed harness. 4. Run a small serial Haiku pilot with the existing graders and readers. 5. Report feasibility, reliability, savings and trade-offs.

## Files

- follow-up/turn-economics/README.md (+181 -0, 181 lines)
- follow-up/turn-economics/attribute.cjs (+247 -0, 247 lines)
- follow-up/turn-economics/attribute.test.cjs (+118 -0, 118 lines)
- follow-up/turn-economics/batch-replay.cjs (+95 -0, 95 lines)
- follow-up/turn-economics/batch-replay.json (+84 -0, 84 lines)
- follow-up/turn-economics/pilot.json (+45 -0, 45 lines)
- follow-up/turn-economics/results.json (+2504 -0, 2504 lines)
- follow-up/turn-economics/summarise.cjs (+132 -0, 132 lines)
- follow-up/turn-economics/summarise.test.cjs (+51 -0, 51 lines)
- follow-up/turn-economics/treatments/fewer/AGENTS.md (+60 -0, 60 lines)
- follow-up/turn-economics/treatments/short/AGENTS.md (+34 -0, 34 lines)

## Checked

- `node --test in follow-up/turn-economics -> 11 passed, 0 failed; node batch-replay.cjs -> batched begin lets an edit to a peer's file through, refusing begin blocks it (batch-replay.json); harness suite on a refusing-begin copy of 0c3e9d1 -> 346 passed, 2 failed (both assert the old overlap note), unpatched copy 348 passed, 2 skipped`
- cost: 28 min from begin to finish; Claude tokens priced as 79,533 input tokens (input ×1: 10; cache write ×1.25: 41,650, ×2: 0; cache read ×0.1: 76,407; output ×5: 3,964); 1 session
- tests the diff adds: follow-up/turn-economics/attribute.test.cjs::stream events with one message id count as one request and share the turn output, follow-up/turn-economics/attribute.test.cjs::shell commands map to the four kinds of work, follow-up/turn-economics/attribute.test.cjs::a reply that the Stop hook sends back counts as bookkeeping, follow-up/turn-economics/attribute.test.cjs::file tools split record notes from project edits, follow-up/turn-economics/attribute.test.cjs::a harness refusal tags later requests until a bookkeeping call succeeds, follow-up/turn-economics/attribute.test.cjs::removing a request also removes what it added to every later kept request, follow-up/turn-economics/attribute.test.cjs::a resumed process counts its session meter once and a stopped one leaves it incomplete, follow-up/turn-economics/attribute.test.cjs::case names map to campaign, fixture, setup and role, and 3 more
- new duplicate blocks: 0
- complexity share (functions over 10): 0.51 (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 6 in 2901 words: same-opening "the", same-opening "the", bold-labels "6 items", bold-labels "5 items", bold-labels "3 items"
- repo structure, begin → now: code files 495 → 738; lines 87,589 → 139,735; median length 99 → 115; 90th percentile length 444 → 506; over 400 lines 59 → 106; over 800 lines 13; deepest folder level 13; lines in repeated 6-line blocks 22,631 → 58,155; internal imports 490 → 642; import cycles 2; largest experiments/contract-tests/pinned/etl_pipeline/tests/test_checkpoint_3.py (2,166 lines); fullest folder harness/scripts/hooks (53 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)
- repo repetition counts matching lines across the checkout. The duplicate check needs 6 meaningful added lines in one run.

## Left over

Live Haiku pilot in pilot.json (smoke of 6 cases, about 6.9M raw tokens) waits for the owner's go-ahead and for the SlopCodeBench campaign to end; its runner (treatment setups in coding-profile.cjs) is not built; results.json is a 17:05 snapshot taken while that campaign ran
