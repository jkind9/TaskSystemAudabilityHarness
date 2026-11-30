---
id: "92"
title: Expose selected Codex skills in ordinary external projects
status: done
session: 01a22c43-d26b-7553-b4a3-9046cda8b950
files:
  - harness/tools/install-codex-lean.cjs
  - harness/tools/codex-lean-skills.cjs
  - harness/task-system/tests/test_install_codex_lean.js
  - harness/README.md
created: 2026-11-30
---
# Expose selected Codex skills in ordinary external projects

## Goal

Codex exposes the same pinned skills when the current project is outside its profile home.

## Plan

1. Install the selected skills in the native user catalogue. 2. Check discovery from an independent Git project and keep unrelated skills and configuration.

## Files

- harness/task-system/tests/test_install_codex_lean.js (+3 -0, 87 lines)
- harness/tools/install-codex-lean.cjs (+5 -5, 115 lines)

## Checked

- `node --test harness/task-system/tests/test_install_codex_lean.js -> 3 passed. Native skills/list in an unrelated new Git project saw 16 user skills, zero repository skills and zero plugin skills after installation, without a model call.`
- cost: 2 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): 0.39 (was 0.39)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 95 words
- repo structure, last commit → now: code files 375; lines 52,667 → 52,670; median length 92; 90th percentile length 282; over 400 lines 25; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,745; internal imports 449; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/lean-board.js (by 26 files)

## Left over

none
