---
id: "48"
title: Stage the queue cost retest and Superpowers comparison
status: done
session: 01a21999-e9cb-73d3-a5ec-394dfb42b9de
files:
  - follow-up/study-006/e2e/profile.cjs
  - follow-up/study-006/e2e/campaign.cjs
  - follow-up/study-006/e2e/headless.cjs
  - follow-up/study-006/e2e/retest.cjs
  - follow-up/study-006/e2e/retest.test.cjs
  - follow-up/study-006/protocol.json
  - follow-up/study-006/README.md
  - follow-up/study-006/results/ready-manifest.json
  - follow-up/study-006/results/matched.json
  - follow-up/study-006/results/retest-readiness.json
  - follow-up/study-006/e2e/outcome-cost.cjs
  - follow-up/study-006/e2e/scenarios.cjs
  - follow-up/study-006/e2e/local.test.cjs
  - follow-up/study-006/e2e/isolation.cjs
  - follow-up/study-006/.gitattributes
created: 2026-11-26
---
# Stage the queue cost retest and Superpowers comparison

## Goal

Stage a matched test of the original and revised candidates and the pinned public comparator, with spend per verified unit.

## Plan

1. Pin and prepare the three profiles. 2. Check the comparator in the isolated environment. 3. Test outcome costs and freeze the retest inputs.

## Files

- follow-up/study-006/.gitattributes (+1 -0, 1 lines)
- follow-up/study-006/README.md (+34 -20, 53 lines)
- follow-up/study-006/e2e/campaign.cjs (+30 -15, 287 lines)
- follow-up/study-006/e2e/headless.cjs (+2 -1, 46 lines)
- follow-up/study-006/e2e/isolation.cjs (+1 -1, 275 lines)
- follow-up/study-006/e2e/local.test.cjs (+3 -3, 479 lines)
- follow-up/study-006/e2e/outcome-cost.cjs (+61 -0, 61 lines)
- follow-up/study-006/e2e/profile.cjs (+11 -5, 128 lines)
- follow-up/study-006/e2e/retest.cjs (+130 -0, 130 lines)
- follow-up/study-006/e2e/retest.test.cjs (+85 -0, 85 lines)
- follow-up/study-006/e2e/scenarios.cjs (+14 -2, 442 lines)
- follow-up/study-006/protocol.json (+4 -2, 101 lines)
- follow-up/study-006/results/matched.json (+6 -0, 6 lines)
- follow-up/study-006/results/ready-manifest.json (+14 -11, 53 lines)
- follow-up/study-006/results/retest-readiness.json (+253 -0, 253 lines)

## Checked

- `node --test follow-up/study-006/e2e/local.test.cjs follow-up/study-006/e2e/retest.test.cjs -> 38 passed, 0 failed. headless.cjs comparator, isolation and dry -> Windows startup, both candidate hooks, fixtures and grader passed.`
- cost: 20 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- new duplicate blocks: 0
- complexity share (functions over 10): 0.69 (was 0.7)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 2 in 661 words: same-opening "the", same-opening "a"
- repo structure, begin → now: code files 353 → 356; lines 50,486 → 50,796; median length 90 → 89; 90th percentile length 299; over 400 lines 26; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,731; internal imports 386 → 394; import cycles 3 → 4; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (52 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

Run the two staged unscored pilots to measure cost per completed job and per verified result. Native Superpowers requires a host that can start Git Bash.
