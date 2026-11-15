---
id: "25"
title: R1.5 Commit reminder at session start and after finish
status: done
session: 2de9b7c8-83ae-4779-8174-edc0b2f7f55e
files:
  - harness/task-system/commit-note.js
  - harness/task-system/lean.js
  - harness/scripts/hooks/lean-session-note.js
  - harness/task-system/tests/test_commit_note.js
  - harness/task-system/tests/scenarios/golden/*.txt
  - FINDINGS.md
created: 2026-11-15
---
# R1.5 Commit reminder at session start and after finish

## Goal

With uncommitted work, the session-start note and finish add one line naming the file count and hours since the last commit; quiet on a clean tree

## Plan

1. test_commit_note.js: dirty tree with a 31-hour-old commit, clean tree, no commits yet, at session start and after finish; see it fail. 2. commit-note.js (git status count, last commit time, the line); session note and finish print it. In Codex's sandbox finish cannot start git, so the line shows at session start only. 3. Scenarios expected to change: S1, S2, S3, S5, S6 (finish or start on a dirty tree) and S7; S4 unchanged. Review diffs. 4. Suite, finish, commit, deploy.

## Files

- FINDINGS.md (+1 -0, 768 lines)
- harness/scripts/hooks/lean-session-note.js (+6 -1, 29 lines)
- harness/task-system/commit-note.js (+27 -0, 27 lines)
- harness/task-system/lean.js (+3 -0, 265 lines)
- harness/task-system/tests/scenarios/golden/S1_one_session.txt (+1 -0, 117 lines)
- harness/task-system/tests/scenarios/golden/S2_cross_task_copy.txt (+2 -0, 180 lines)
- harness/task-system/tests/scenarios/golden/S3_dirty_at_start.txt (+1 -1, 94 lines)
- harness/task-system/tests/scenarios/golden/S5_copy_exception.txt (+1 -0, 219 lines)
- harness/task-system/tests/scenarios/golden/S6_stop_reminder.txt (+2 -0, 245 lines)
- harness/task-system/tests/scenarios/golden/S7_commit_reminder.txt (+2 -1, 130 lines)
- harness/task-system/tests/test_commit_note.js (+61 -0, 61 lines)

## Checked

- `node --test task-system/tests/test_commit_note.js -> 4 pass (3 failed before the change); test_scenarios.js -> S1, S2, S3, S5, S6, S7 differed by the reminder line only, as named; S4 unchanged; full suite -> 243 tests, 241 pass, 0 fail, 2 skipped`
- cost: 2 min from begin to finish; Claude tokens 1,958,649 (fresh input 15,445, cache read 1,931,381, output 11,823; 1 session)
- new duplicate blocks: 0
- complexity share (functions over 10): 0.43 (was 0.49)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 421 words

## Left over

No time threshold: the line shows on every dirty tree; watch its frequency in the weekly check. Next: Release 1B away notice, then the weekly check and replays.
