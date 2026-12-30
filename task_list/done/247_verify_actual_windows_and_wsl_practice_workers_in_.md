---
id: "247"
title: Verify actual Windows and WSL practice workers in isolation
status: done
session: 01a2c71b-7604-76a0-9648-eec90aa27a35
item: practice-workers
files:
  - docs/harness-investigation/build/practice-workers.md
created: 2026-12-30
---
# Verify actual Windows and WSL practice workers in isolation

## Goal

Can both actual entry points run safely on a disposable setup after the mock passed?

Adopt if: Both actual workers and the grader pass independent cold checks. No shared changes or private leaks. A mock or absent kit leaves the study held.

## Plan

1. Zero benchmark calls. Run python -B tools/discern/test_practice_render.py -v. Follow practice-setup and practice-isolation to stage pinned tools privately. Stop before shared permission, profile or installed changes. 2. Use only python tools/discern/coding_grade.py render-practice <private-folder> under the pinned environment. Verify four prompts across file_backup and etl_pipeline only. Keep all eight reserved problems sealed. 3. Exercise both workers with harmless jobs. Check readable controls, blocked protected paths and network, permitted writes, original bytes and actual grader behaviour. Save safe commands, pins and exits.

## Files

- docs/harness-investigation/build/practice-workers.md (+59 -0, 59 lines)

## Checked

- `python -B tools/discern/test_practice_render.py -v -> 3 mock tests passed. Local kit and sandbox probes confirmed missing Windows and WSL prerequisites.`
- verdict: inconclusive (adopt if: Both actual workers and the grader pass independent cold checks. No shared changes or private leaks. A mock or absent kit leaves the study held.); result docs/harness-investigation/build/practice-workers.md sha256 0a1612b4131c; row in task_list/results.jsonl. Commit docs/harness-investigation/build/practice-workers.md with the work: an item that needs this result starts once it is committed
- cost: 12 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 2 in 720 words: same-opening "the", same-opening "the"
- repo structure, begin → now: code files 322 → 328; lines 48,294 → 48,994; median length 100; 90th percentile length 298; over 400 lines 24; over 800 lines 4; deepest folder level 5; lines in repeated 6-line blocks 1,233; internal imports 412 → 421; import cycles 1; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)
- also changed, not this task's: 9 files (not judged)

## Left over

Provide private kits, correct the file access probe and verify both actual workers and the grader offline before practice.
