---
id: "89"
title: Publish Git-normalized hashes for verified coding inputs
status: done
session: 01a22c43-d26b-7553-b4a3-9046cda8b950
files:
  - harness/task-system/verified-check.js
  - harness/task-system/tests/test_verified_git_inputs.js
created: 2026-11-30
---
# Publish Git-normalized hashes for verified coding inputs

## Goal

A passing Windows CRLF checkout yields verifiable committed inputs while in-session reuse requires the same tested bytes.

## Plan

1. Save canonical input hashes alongside working-byte validation. 2. Verify a real commit and its fresh clone under automatic line ending conversion.

## Files

- harness/task-system/tests/test_verified_git_inputs.js (+33 -0, 33 lines)
- harness/task-system/verified-check.js (+24 -8, 162 lines)

## Checked

- `node --test harness/task-system/tests/test_verified_git_inputs.js harness/task-system/tests/test_verified_check.js -> 7 passed. A fresh clone verified the Git blob hashes for Windows CRLF and binary inputs.`
- cost: 2 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_verified_git_inputs.js::an audited Windows handoff proves the tested CRLF bytes and the committed blobs in a fresh clone
- new duplicate blocks: 0
- complexity share (functions over 10): 0.25 (was 0.26)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 87 words
- repo structure, last commit → now: code files 371 → 374; lines 52,043 → 52,472; median length 92; 90th percentile length 282; over 400 lines 25; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,739 → 3,745; internal imports 438 → 447; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/lean-board.js (by 26 files)
- repo repetition counts matching lines across the checkout. The duplicate check needs 6 meaningful added lines in one run.

## Left over

none
