---
id: "00"
title: Check the starting point and protect current work
status: done
session: 01a273d4-21e6-7312-8801-9d140959a32e
item: r01-baseline
files:
  - Reports/r01.md
  - harness/task-system/tests/test_fast_scenarios.js
created: 2026-12-14
---
# Check the starting point and protect current work

## Goal

Identify the exact dev files, the live checkout and the tests that already fail.

Adopt if: Both boards are distinct, the start is pinned and the old failures have witnesses. No live file changed.

## Plan

1. Follow release-120.md. Check git rev-parse HEAD HEAD:harness, git status --short -uall and git remote here. Inspect the live checkout read-only with git diff --quiet dev -- harness and git worktree list. 2. Run node --test harness/task-system/tests/test_fast_scenarios.js and reproduce the missing sections and dropped wait on disposable projects. 3. Save Reports/r01.md with inputs, old failures, local changes and a safe path to release.

## Files

- Reports/r01.md (+19 -0, 19 lines)

## Checked

- `node --test harness/task-system/tests/test_fast_scenarios.js -> 2 passed. Scratch commands lost one wait and both explanations.`
- verdict: adopted (adopt if: Both boards are distinct, the start is pinned and the old failures have witnesses. No live file changed.); result Reports/r01.md sha256 2cc37ab4498f; row in docs/tasks/results.jsonl. Commit Reports/r01.md with the work: an item that needs this result starts once it is committed
- cost: 1 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 556 words
- repo structure, begin → now: code files 399; lines 55,532; median length 92; 90th percentile length 282; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,757; internal imports 510; import cycles 3; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

Recheck older claims before deployment.
