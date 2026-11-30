---
id: "90"
title: Exclude the shared Fyld catalogue from the dedicated Codex profile
status: done
session: 01a22c43-d26b-7553-b4a3-9046cda8b950
files:
  - harness/tools/install-codex-lean.cjs
  - harness/tools/codex-lean-skills.cjs
  - harness/task-system/tests/test_install_codex_lean.js
  - harness/README.md
created: 2026-11-30
---
# Exclude the shared Fyld catalogue from the dedicated Codex profile

## Goal

Make native Codex discover the pinned 15 Superpowers skills and one Fyld queue skill on a PC with the full shared installation.

## Plan

1. Detect and disable only the native host Fyld skill paths in the dedicated config. 2. Preserve unrelated user settings. 3. Verify the new profile through a real zero-turn skills/list.

## Files

- harness/README.md (+3 -1, 654 lines)
- harness/task-system/tests/test_install_codex_lean.js (+14 -0, 84 lines)
- harness/tools/codex-lean-skills.cjs (+64 -0, 64 lines)
- harness/tools/install-codex-lean.cjs (+8 -3, 115 lines)

## Checked

- `node --test harness/task-system/tests/test_install_codex_lean.js -> 3 passed. The native Codex skills/list in the same otherwise empty home went from 286 enabled skills to the pinned 15 plus the queue skill, with zero model calls.`
- cost: 3 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_install_codex_lean.js::native exclusions preserve unrelated skills, system skills and existing user settings
- new duplicate blocks: 0
- complexity share (functions over 10): 0.26 (was 0.38)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 206 words
- repo structure, last commit → now: code files 374 → 375; lines 52,567 → 52,650; median length 92; 90th percentile length 282; over 400 lines 25; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,745; internal imports 447 → 449; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/lean-board.js (by 26 files)

## Left over

none
