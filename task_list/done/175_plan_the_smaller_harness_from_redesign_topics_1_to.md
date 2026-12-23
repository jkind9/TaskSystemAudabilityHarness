---
id: "175"
title: Plan the smaller harness from redesign topics 1 to 7
status: done
session: 01a2a330-2810-73c2-8e95-b8aabe246fff
files:
  - docs/harness-investigation/redesign/plan.md
  - docs/harness-investigation/redesign/README.md
created: 2026-12-23
---
# Plan the smaller harness from redesign topics 1 to 7

## Goal

Give the owner a two-page plan and mark topic 8 done.

## Plan

1. Read the findings and compare patches. 2. Map the parts, tests and ways back. 3. Check and publish the plan and index.

## Files

- docs/harness-investigation/redesign/README.md (+8 -8, 44 lines)
- docs/harness-investigation/redesign/plan.md (+63 -0, 63 lines)
- tools/redesign/6-changing-queue/rules.md (+6 -0, 6 lines)

## Checked

- `git apply --cached --check on a temporary index at 1c82b25 -> all four patches fit together. PowerShell Test-Path -> all 10 links resolve. git diff --cached --check -> clean.`
- cost: 8 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 893 words
- repo structure, begin → now: code files 557 → 563; lines 72,703 → 73,175; median length 94; 90th percentile length 249 → 244; over 400 lines 27; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,893; internal imports 942 → 945; import cycles 7; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

Owner choices end the plan. No build or model tests requested.
