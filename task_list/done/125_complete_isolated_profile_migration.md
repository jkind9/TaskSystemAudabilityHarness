---
id: "125"
title: Complete isolated profile migration
status: done
session: 01a26cb7-254c-7bf2-9d44-a554bd89422a
files:
  - harness/tools/install.cjs
  - harness/tools/coding-profile.cjs
  - harness/task-system/tests/test_coding_profile.js
  - harness/task-system/tests/test_install_profile.js
  - README.md
created: 2026-12-13
---
# Complete isolated profile migration

## Goal

Update an existing isolated profile to the new harness while preserving personal configuration

## Plan

1. Safely migrate profile bindings with recovery. 2. Test upgrades and hook activation. 3. Install and verify the profile.

## Files

- harness/task-system/tests/test_coding_profile.js (+20 -1, 111 lines)
- harness/tools/coding-profile.cjs (+53 -1, 235 lines)
- harness/tools/install.cjs (+2 -2, 177 lines)

## Checked

- `node --test task-system/tests/*.js scripts/hooks/tests/*.js -> 446 passed, 2 excluded`
- cost: 4 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_coding_profile.js::upgrade moves managed bindings and preserves profile configuration
- new duplicate blocks: 0
- complexity share (functions over 10): 0.37 (was 0.28)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 88 words
- repo structure, begin → now: code files 484; lines 63,999 → 64,070; median length 92; 90th percentile length 255; over 400 lines 26; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,856; internal imports 699; import cycles 5; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (56 code files); most imported harness/task-system/lean-board.js (by 29 files)

## Left over

Investigate MCP error as a separate request; newly installed hooks need a fresh session to verify.
