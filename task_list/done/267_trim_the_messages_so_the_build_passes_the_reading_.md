---
id: "267"
title: Trim the messages so the build passes the reading limit
usage_receipt: c72d6c50cf92ab466fc6dd91087bf0d017a5827b3e1091492648df5f6e5a1852
status: done
session: 458865af-8c39-43a9-8888-fd00ede82cb0
item: trim-messages
files:
  - harness/task-system/finish-commit.js
  - harness/task-system/lean.js
  - harness/core/AGENTS.md
  - docs/harness-investigation/build/trim-messages.md
  - harness/task-system/queue.js
  - harness/task-system/plain-english.js
  - harness/README.md
  - harness/task-system/tests/test_finish_scope.js
  - harness/task-system/tests/test_lean_flow.js
  - harness/task-system/tests/test_queue_claims.js
  - harness/task-system/tests/test_plain_english.js
  - harness/task-system/shared-files.js
  - harness/task-system/tests/test_finish_unsaved.js
created: 2026-12-30
---
# Trim the messages so the build passes the reading limit

## Goal

Can the build say the same in about 50 fewer tokens?

Adopt if: gate.cjs c423e6b <commit> --final prints no STOP. No rule or refusal loses its meaning. The printed commit command still names only the task's own files. The suite passes. A fresh checker agrees.

## Plan

1. gate.cjs c423e6b 239d162 --final stops at 3,620 tokens. That is 61% of old dev's 5,952 and the limit is 60%, so 3,571 or fewer passes. Never change the limit. Allow some room, because later fixes add text. 2. The largest new part is the commit command that finish prints. It names every file twice, which added about 77 tokens. Look for a shorter command that still commits only the task's own files in Bash and PowerShell, for example finish --commit as the main advice. 3. Keep every rule in rules-meaning.md and every refusal. 4. Work in private/core-join on a new branch from candidate. Run the suite, the gate and the printed commands. 5. Have a fresh checker repeat the two-session commit test in exclusive-claims.md.

## Files

- docs/harness-investigation/build/trim-messages.md (+209 -0, 209 lines)
- harness/README.md (+1 -1, 582 lines)
- harness/task-system/finish-commit.js (+93 -28, 175 lines)
- harness/task-system/lean.js (+11 -9, 511 lines)
- harness/task-system/plain-english.js (+2 -1, 38 lines)
- harness/task-system/queue.js (+2 -4, 798 lines)
- harness/task-system/shared-files.js (+8 -3, 182 lines)
- harness/task-system/tests/test_finish_scope.js (+51 -10, 148 lines)
- harness/task-system/tests/test_finish_unsaved.js (+171 -0, 171 lines)
- harness/task-system/tests/test_lean_flow.js (+1 -1, 649 lines)
- harness/task-system/tests/test_plain_english.js (+7 -0, 107 lines)
- harness/task-system/tests/test_queue_claims.js (+1 -0, 159 lines)

## Checked

- `independent check of e20cb62 -> 543 passed 0 failed 3 skipped; final gate PASS at 3530 tokens`
- verdict: adopted (adopt if: gate.cjs c423e6b <commit> --final prints no STOP. No rule or refusal loses its meaning. The printed commit command still names only the task's own files. The suite passes. A fresh checker agrees.); result docs/harness-investigation/build/trim-messages.md sha256 b5d37b42ba63; row in task_list/results.jsonl. Commit docs/harness-investigation/build/trim-messages.md with the work: an item that needs this result starts once it is committed
- cost: 85 min from begin to finish; Claude tokens priced as 17,726,867 input tokens (input ×1: 735; cache write ×1.25: 4,481,357, ×2: 0; cache read ×0.1: 82,604,658; output ×5: 772,794); 1 session
- tests the diff adds: harness/task-system/tests/test_finish_scope.js::a commit that Git refuses says why and what to do, and changes nothing of another session, harness/task-system/tests/test_finish_unsaved.js::a listed new file that git ignores is named, and the printed command names one removed only from Git, harness/task-system/tests/test_finish_unsaved.js::a failed commit shows the reason, not the line-ending warnings: , harness/task-system/tests/test_finish_unsaved.js::600 new files with long names are saved, and are too many for a printed command, harness/task-system/tests/test_finish_unsaved.js::git that cannot start is reported, not thrown, harness/task-system/tests/test_finish_unsaved.js::--commit on a task without a queue item commits it the same way, harness/task-system/tests/test_finish_unsaved.js::a task with nothing to name commits nothing, whatever else is staged, harness/task-system/tests/test_plain_english.js::an item with no explanation shows its goal once
- new duplicate blocks: 0
- complexity share (functions over 10): 0.47 (was 0.49)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 1 in 1649 words: bold-labels "6 items"
- repo structure, begin → now: code files 293 → 310; lines 40,780 → 42,398; median length 99 → 96; 90th percentile length 280 → 265; over 400 lines 18; over 800 lines 1; deepest folder level 4; lines in repeated 6-line blocks 900 → 942; internal imports 448 → 466; import cycles 1; largest harness/scripts/lib/install-lifecycle.js (1,209 lines); fullest folder harness/task-system/tests (61 code files); most imported harness/task-system/tests/queue-fixture.js (by 42 files)
- repo repetition counts matching lines across the checkout. The duplicate check needs 6 meaningful added lines in one run.
- also changed, not this task's: 34 files (not judged)

## Left over

Rare known limits are in the report. Not run on GitHub yet.
