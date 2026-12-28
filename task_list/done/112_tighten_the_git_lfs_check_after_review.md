---
id: "112"
title: Tighten the Git LFS check after review
status: done
session: 68e727a1-3920-4f15-ab61-95650b3b4325
files:
  - harness/checks/baseline.cjs
  - harness/checks/run.cjs
  - harness/task-system/tests/test_lfs_files.js
created: 2026-12-28
---
# Tighten the Git LFS check after review

## Goal

Match only real LFS pointers, in repositories that use LFS, and survive a file deleted during the check

## Plan

1. Move the rule into one function used by begin and finish. 2. Add a test for each fault the review found.

## Files

- harness/checks/baseline.cjs (+13 -5, 70 lines)
- harness/checks/run.cjs (+3 -2, 116 lines)
- harness/task-system/tests/test_lfs_files.js (+27 -1, 72 lines)

## Checked

- `node --test over all harness tests -> 400 of 402 pass, 0 fail, 2 need the harness history`
- cost: 3 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- new duplicate blocks: 0
- complexity share (functions over 10): 0.49 (was 0.52)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 89 words

## Left over

An LFS edit that keeps the file size is not noticed.
