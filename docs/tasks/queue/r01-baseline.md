---
verdict: adopted
session: 01a273d4-21e6-7312-8801-9d140959a32e
task: 00
id: r01-baseline
title: Check the starting point and protect current work
status: done
rank: 1
waits_on: 
adopt_if: Both boards are distinct, the start is pinned and the old failures have witnesses. No live file changed.
changed_by: 01a27174-790a-7123-9d0b-62652fc94ee5
---
# Check the starting point and protect current work

## Goal

Identify the exact dev files, the live checkout and the tests that already fail.

## In plain English

We need to know what people are using before changing it. Compare the installed files with the saved version and record any work that belongs to someone else.

## Plan

1. Follow release-120.md. Check git rev-parse HEAD HEAD:harness, git status --short -uall and git remote here. Inspect the live checkout read-only with git diff --quiet dev -- harness and git worktree list. 2. Run node --test harness/task-system/tests/test_fast_scenarios.js and reproduce the missing sections and dropped wait on disposable projects. 3. Save Reports/r01.md with inputs, old failures, local changes and a safe path to release.
