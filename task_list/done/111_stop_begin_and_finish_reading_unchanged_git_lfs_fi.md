---
id: "111"
title: Stop begin and finish reading unchanged Git LFS files
status: done
session: 68e727a1-3920-4f15-ab61-95650b3b4325
files:
  - harness/checks/run.cjs
  - harness/checks/baseline.cjs
  - harness/task-system/tests/test_lfs_files.js
created: 2026-12-28
---
# Stop begin and finish reading unchanged Git LFS files

## Goal

Cut begin and finish from about a minute to about a second in a repository with thousands of LFS files

## Plan

1. Treat an LFS file whose size equals its committed pointer as unchanged. 2. Use the rule in begin and finish. 3. Test an unchanged and a changed LFS file. 4. Time both on a real large repository.

## Files

- harness/checks/baseline.cjs (+7 -1, 62 lines)
- harness/checks/run.cjs (+2 -1, 115 lines)
- harness/task-system/tests/test_lfs_files.js (+46 -0, 46 lines)

## Checked

- `node --test task-system/tests/*.js scripts/hooks/tests/*.js -> 397 passed, 0 failed, 2 skipped; node --test tools/deploy-harness-selftest.cjs -> 7 passed; the new test without the fix -> 2 of 3 failed; timed on a repository with 3,005 LFS files -> begin 0.9 s, finish checks 1.3 to 1.5 s, against more than 100 s for begin and 58 s for the finish checks before`
- cost: 2 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_lfs_files.js::begin saves only the LFS file whose size differs from its pointer, harness/task-system/tests/test_lfs_files.js::finish reports only the LFS file whose size differs from its pointer, harness/task-system/tests/test_lfs_files.js::finish reports an LFS file changed after begin
- new duplicate blocks: 0
- complexity share (functions over 10): 0.52 (was 0.3)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 107 words
- repo structure, begin → now: code files 399 → 400; lines 55,532 → 55,585; median length 92; 90th percentile length 282 → 279; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,757 → 3,764; internal imports 510; import cycles 3; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)
- repo repetition counts matching lines across the checkout. The duplicate check needs 6 meaningful added lines in one run.

## Left over

An LFS edit that keeps the file size is not noticed. The candidate branch does not have this fix.
