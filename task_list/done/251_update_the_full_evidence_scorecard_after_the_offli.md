---
id: "251"
title: Update the full evidence scorecard after the offline checks
status: done
session: 01a2c71b-7604-76a0-9648-eec90aa27a35
item: offline-scorecard
files:
  - docs/harness-investigation/build/offline-scorecard.md
created: 2026-12-30
---
# Update the full evidence scorecard after the offline checks

## Goal

Which findings can be used now and what evidence is still missing for each part?

Adopt if: Each row is accounted for and unsupported claims remain held. This checkpoint grants no launch or release permission.

## Plan

1. Use git show and task_list/results.jsonl to verify new evidence and exact revisions. Preserve the task 243 snapshot. 2. Write a dated full scorecard in docs/harness-investigation/build/offline-scorecard.md with the observed, historical, simulated and untested evidence side by side. Separate core, each addition, each route and each skill. Include costs and next tests. 3. Check local links, controls and counts independently. Zero benchmark calls. Keep the formal decision and replay waits intact.

## Files

- docs/harness-investigation/build/offline-scorecard.md (+156 -0, 156 lines)

## Checked

- `node -e ledger and Markdown comparison -> six committed result blobs and SHA-256 values matched, 84 local links resolved, both numerical tables and decision rules matched the earlier card`
- verdict: measured (adopt if: Each row is accounted for and unsupported claims remain held. This checkpoint grants no launch or release permission.); result docs/harness-investigation/build/offline-scorecard.md sha256 95f7287bfc5e; row in task_list/results.jsonl. Commit docs/harness-investigation/build/offline-scorecard.md with the work: an item that needs this result starts once it is committed
- cost: 4 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 3 in 1893 words: same-opening "the", same-opening "the", same-opening "a"
- repo structure, begin → now: code files 329; lines 49,254; median length 100; 90th percentile length 299; over 400 lines 24; over 800 lines 4; deepest folder level 5; lines in repeated 6-line blocks 1,233; internal imports 427; import cycles 1; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)
- also changed, not this task's: 4 files (not judged)

## Left over

Resume only on owner direction. Check report evidence and the file probe offline first. Whole-team cost, both audits and formal release decisions remain open.
