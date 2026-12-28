---
id: "30"
title: Stop finish reading unchanged Git LFS files
status: done
session: 68e727a1-3920-4f15-ab61-95650b3b4325
files:
  - harness/checks/run.cjs
  - harness/task-system/tests/test_lfs_files.js
created: 2026-12-28
---
# Stop finish reading unchanged Git LFS files

## Goal

Cut finish from about a minute to about a second in a repository with thousands of LFS files

## Plan

1. Treat an LFS file whose size equals its committed pointer as unchanged. 2. Test it. 3. Deploy with the script.

## Files

- harness/checks/run.cjs (+6 -0, 112 lines)
- harness/task-system/tests/test_lfs_files.js (+32 -0, 32 lines)

## Checked

- `node --test task-system/tests/*.js scripts/hooks/tests/*.js -> 259 passed, 0 failed, 2 skipped; timed on a repository with 3,005 LFS files -> finish checks 0.9 s, 58 s before`
- cost: 1 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- new duplicate blocks: 0
- complexity share (functions over 10): 0 (was 0)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 83 words

## Left over

Deploy with tools/deploy-harness.cjs. An LFS edit that keeps the file size is not noticed. This line and dev still differ.
