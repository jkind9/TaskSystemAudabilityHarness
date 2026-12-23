---
id: "120"
title: Plan the fixed dev release and the next candidate
status: done
session: 01a27174-790a-7123-9d0b-62652fc94ee5
files:
  - docs/harness-investigation/release-120.md
  - docs/harness-investigation/new-candidate.md
  - docs/harness-investigation/README.md
  - private/release-120/**
created: 2026-12-14
---
# Plan the fixed dev release and the next candidate

## Goal

Prepare a paused repair and release queue and a separate plan for a new candidate based on verified deployed dev.

## Plan

1. Check current work, branch identities and writing templates. 2. Create a separate paused queue and write both plans. 3. Verify the order, holds, links and starting instructions.

## Files

- docs/harness-investigation/README.md (+3 -1, 52 lines)
- docs/harness-investigation/new-candidate.md (+114 -0, 114 lines)
- docs/harness-investigation/release-120.md (+80 -0, 80 lines)

## Checked

- `Node read-only board audit and git diff --check -> 47 links and anchors resolved, 10 cards matched goals and dependencies, isolated dev tree pinned, only r01 eligible in memory, real board paused with no lanes or claims`
- cost: 6 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 2 in 2817 words: same-opening "the", bold-labels "5 items"
- repo structure, begin → now: code files 521; lines 69,276; median length 94; 90th percentile length 263; over 400 lines 27; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,868; internal imports 884; import cycles 7; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

Await the Release 120 start prompt. No harness edits, installation, deployment, merge, push or candidate branch. Preserve existing local edits. Main waits for owner review of the full difference.
