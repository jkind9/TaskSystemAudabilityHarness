---
id: "121"
title: Trust the Codex harness hooks during coding-profile setup
status: done
session: f9180f48-aa7e-4cf9-96aa-2d53c5b87b21
files:
  - harness/tools/coding-profile.cjs
  - harness/task-system/tests/test_coding_profile.js
created: 2026-12-12
---
# Trust the Codex harness hooks during coding-profile setup

## Goal

Codex runs the profile's harness hooks without a hand edit, including after hooks.json changes

## Plan

1. Ask codex app-server hooks/list for the profile's hooks and hashes. 2. Replace their [hooks.state] entries in the profile config.toml. 3. Test the config rewrite (new and replaced entries). 4. Run setup here and confirm all four hooks report trusted.

## Files

- harness/task-system/tests/test_coding_profile.js (+13 -1, 92 lines)
- harness/tools/coding-profile.cjs (+45 -4, 183 lines)

## Checked

- `node --test harness/task-system/tests/test_coding_profile.js -> 2 pass; reset profile config.toml to pre-trust copy, ran node tools/coding-profile.cjs -> 'Trusted 4 Codex hooks', codex app-server hooks/list -> 4 trusted; second run -> still 4 entries`
- cost: 2 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_coding_profile.js::hook trust adds new entries and replaces a changed hook hash
- new duplicate blocks: 0
- complexity share (functions over 10): 0 (was 0)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 106 words
- repo structure, begin → now: code files 356; lines 53,378 → 53,431; median length 96; 90th percentile length 313; over 400 lines 28; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 7,542 → 7,533; internal imports 361; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (53 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

Re-run tools/coding-profile.cjs after a render that changes codex-hooks.json.
