---
id: "46"
title: Final plan for review: one session page, orchestrator with helpers, fixes first
status: done
session: 5f3ebb3b-a890-4afa-a72f-087b7b7d0e98
files:
  - PLAN.md
  - docs/study-5.md
  - docs/study-5-plan.md
  - docs/haiku-harness-benchmark.md
  - STUDY-5-REPORT.md
  - STUDY-5-PLAN.md
  - HAIKU-HARNESS-BENCHMARK.md
  - README.md
  - FINDINGS.md
  - follow-up/study-005/README.md
created: 2026-11-26
---
# Final plan for review: one session page, orchestrator with helpers, fixes first

## Goal

One plan document at the repository root that a reviewer can read cold, with stale root documents moved into docs/

## Plan

1. Write PLAN.md from the validated review, the deploy recommendation and the owner's decisions (one page, orchestrator, 1 GPU + 1 CPU + 1 researcher). 2. Move STUDY-5-PLAN.md, STUDY-5-REPORT.md and HAIKU-HARNESS-BENCHMARK.md into docs/ and fix their relative links. 3. Point README, FINDINGS and the Study 5 README at the new paths. 4. Check every link resolves.

## Files

- FINDINGS.md (+1 -1, 837 lines)
- HAIKU-HARNESS-BENCHMARK.md (+0 -251, 0 lines)
- PLAN.md (+351 -0, 351 lines)
- README.md (+3 -1, 287 lines)
- STUDY-5-PLAN.md (+0 -312, 0 lines)
- STUDY-5-REPORT.md (+0 -250, 0 lines)
- docs/haiku-harness-benchmark.md (+251 -0, 251 lines)
- docs/study-5-plan.md (+312 -0, 312 lines)
- docs/study-5.md (+250 -0, 250 lines)
- follow-up/study-005/README.md (+1 -1, 49 lines)

## Checked

- `node scratchpad/check-links.cjs -> 120 relative links in PLAN.md, the 3 moved docs, README, FINDINGS and the Study 5 README; 1 broken, FINDINGS.md:269, a placeholder link already in HEAD`
- cost: 4 min from begin to finish; Claude tokens priced as 477,839 input tokens (input ×1: 20; cache write ×1.25: 0, ×2: 28,629; cache read ×0.1: 2,904,064; output ×5: 26,031); 1 session
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 13 in 11126 words: same-opening "its", same-opening "a", same-opening "the", bold-labels "11 items", bold-labels "4 items"
- repo structure, begin → now: code files 321; lines 46,472; median length 92; 90th percentile length 299; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,699; internal imports 328; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (52 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

The owner reviews PLAN.md before any step is built; Nothing is committed: this branch's work, the plan and the moves are all uncommitted; FINDINGS.md:269 keeps its placeholder link from before this task
