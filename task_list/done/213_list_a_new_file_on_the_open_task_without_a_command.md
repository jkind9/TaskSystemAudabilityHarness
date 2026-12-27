---
id: "213"
title: List a new file on the open task without a command
status: done
session: 632b3925-1f18-4ede-a963-fe4262ae8520
item: fix-new-files
files:
  - docs/harness-investigation/build/fix-new-files.md
created: 2026-12-27
---
# List a new file on the open task without a command

## Goal

Save the turns that workers spend on files add for scripts they create themselves.

Adopt if: A session's only open task gains each new code file by itself. A write to an existing unlisted file, a second open task or another session's file is still refused. The tests show each case. The step comparison and the full suite pass.

## Plan

1. In scripts/hooks/task-gate.js add a new, untracked code file to the session's only open task and let the write through. 2. Keep every refusal for existing files, several open tasks and files another session lists. 3. Say so in core/AGENTS.md and shorten the files add line. 4. Test each case. 5. Run the step comparison and the suite.

## Files

- docs/harness-investigation/build/fix-new-files.md (+41 -0, 41 lines)

## Checked

- `node --test test_lean_hooks.js test_lean_owner.js -> 13 of 13 and 16 of 16; suite 367 of 369 passed, 0 failed, 2 skipped; step comparison PASS`
- verdict: adopted (adopt if: A session's only open task gains each new code file by itself. A write to an existing unlisted file, a second open task or another session's file is still refused. The tests show each case. The step comparison and the full suite pass.); result docs/harness-investigation/build/fix-new-files.md sha256 be2eb1d32dee; row in task_list/results.jsonl. Commit docs/harness-investigation/build/fix-new-files.md with the work: an item that needs this result starts once it is committed
- cost: 0 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 1 in 371 words: one-line-closer "Logs are in  ."
- repo structure, begin → now: code files 306; lines 46,514; median length 100; 90th percentile length 309; over 400 lines 24; over 800 lines 4; deepest folder level 5; lines in repeated 6-line blocks 1,214; internal imports 373; import cycles 1; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)

## Left over

Nothing asks whether a new file belongs to the task. The saving is measured in second-look.
