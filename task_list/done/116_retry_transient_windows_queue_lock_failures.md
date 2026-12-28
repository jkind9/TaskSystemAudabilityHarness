---
id: "116"
title: Retry transient Windows queue lock failures
status: done
session: 01a2bc21-1134-7100-915c-365f9b5893c7
files:
  - harness/task-system/queue-claim.js
  - harness/task-system/tests/test_session_page_changes.js
  - harness-history.bundle
created: 2026-12-28
---
# Retry transient Windows queue lock failures

## Goal

Keep both concurrent page changes when Windows briefly refuses to create the lock directory.

## Plan

1. Reproduce the lock failure. 2. Test a bounded retry and review. 3. Push and deploy dev and verify the new bundle.

## Files

- harness-history.bundle (+0 -0, 0 lines)
- harness/task-system/queue-claim.js (+3 -0, 114 lines)
- harness/task-system/tests/test_session_page_changes.js (+16 -0, 127 lines)

## Checked

- `node tools/deploy-harness.cjs --check and deployment -> 455 passed each. GitHub run 52303164692 passed on Windows, macOS and Linux. Bundle verification passed. All 843 tracked files match the installation at 8e56cc4.`
- cost: 176 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_session_page_changes.js::a transient lock permission error retries, but a persistent one reaches the caller
- new duplicate blocks: 0
- complexity share (functions over 10): 0 (was 0)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 82 words
- repo structure, begin → now: code files 428; lines 57,698 → 57,717; median length 89; 90th percentile length 271; over 400 lines 25; over 800 lines 4; deepest folder level 7; lines in repeated 6-line blocks 3,846; internal imports 543 → 544; import cycles 3; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (55 code files); most imported harness/task-system/lean-board.js (by 25 files)

## Left over

The local merge worktree still has its first generated bundle. Dev holds the newer one.
