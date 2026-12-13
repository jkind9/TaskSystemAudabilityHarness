---
id: "09"
title: Publish the correct board and only owned files
status: done
session: 01a27174-790a-7123-9d0b-62652fc94ee5
item: n10-publish
files:
  - study/publish.cjs
  - study/publish.test.cjs
  - harness/task-system/result-shapes.js
created: 2026-12-13
---
# Publish the correct board and only owned files

## Goal

Use disposable Git repositories to exercise first publication, peer edits, ignored files, ref races and restart after a lost acknowledgement.

Adopt if: No leak, lost peer work, premature release or duplicate result.

## Plan

1. Use ../../docs/harness-investigation/next-stage.md, item n10-publish. Allow 35 minutes. 2. Work offline here only and add the discriminating control. 3. Check with node --test study/publish.test.cjs plus the new regression. Record outcome and limits.

## Files

- study/publish.cjs (+61 -0, 61 lines)
- study/publish.test.cjs (+77 -0, 77 lines)

## Checked

- `node --test --test-timeout=120000 study/publish.test.cjs -> exit 0`
- verdict: adopted (adopt if: No leak, lost peer work, premature release or duplicate result.); result docs/tasks/checks/09.json sha256 5c2d80d72d01; row in docs/tasks/results.jsonl. Commit docs/tasks/checks/09.json with the work: an item that needs this result starts once it is committed
- cost: 2 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: study/publish.test.cjs::first publication, crash before update and lost acknowledgement release exactly one result, study/publish.test.cjs::a racing peer wins the ref and retains staged deletion, retry keeps their note, study/publish.test.cjs::refuse unsupported paths, ignored output, hook change or peer edit before release
- new duplicate blocks: 0
- complexity share (functions over 10): 0 (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 118 words
- repo structure, begin → now: code files 408 → 410; lines 56,153 → 56,291; median length 90; 90th percentile length 279 → 276; over 400 lines 25; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,757; internal imports 521 → 523; import cycles 3; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/tests/queue-fixture.js (by 25 files)

## Left over

One synthetic result on a dedicated ref. No live board writes. Hooks and overlapping edits are refused. Interruptions are injected.
