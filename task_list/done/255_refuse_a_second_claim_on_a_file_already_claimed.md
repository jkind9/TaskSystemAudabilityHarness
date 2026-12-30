---
id: "255"
title: Refuse a second claim on a file already claimed
usage_receipt: 1f8d5b71ec8e80bb685c32aa7f69e5276e9094252c670f827f4390c9c06d65b9
status: done
session: 458865af-8c39-43a9-8888-fd00ede82cb0
item: exclusive-claims
files:
  - harness/task-system/lean.js
  - harness/task-system/queue-claim.js
  - harness/task-system/claim.js
  - harness/task-system/lean-board.js
  - harness/task-system/shared-files.js
  - harness/task-system/tests/test_exclusive_claims.js
  - tools/redesign/8-conductor/delegation-rehearsal.cjs
  - docs/harness-investigation/build/exclusive-claims.md
  - harness/scripts/hooks/task-gate.js
  - harness/task-system/task.js
  - harness/task-system/tests/test_lock_retry.js
  - harness/task-system/tests/test_lean_owner.js
  - harness/task-system/tests/test_live_queue_regressions.js
  - harness/task-system/repository-file.js
  - harness/task-system/tests/test_claimed_names.js
  - harness/tools/dispatch.cjs
  - harness/task-system/finish-commit.js
  - harness/task-system/tests/test_finish_scope.js
  - harness/task-system/checkpoint.js
  - harness/task-system/tests/test_close_checkpoint.js
  - harness/task-system/tests/test_claim_patterns.js
created: 2026-12-30
---
# Refuse a second claim on a file already claimed

## Goal

Can two sessions still be given the same file?

Adopt if: All six second claims on the repaired build are refused before a record opens. The six on installed dev still show the fault. The first writer keeps the file. Takeover and release still work. The suite and step comparison pass.

## Plan

1. Reproduce the fault with node tools/redesign/8-conductor/delegation-rehearsal.cjs. First make it find the installed copy from the target of ~/.claude/task-system. It assumes ~/.agents/harness and stops with MODULE_NOT_FOUND on this PC. It then probes installed dev six times and private/redesign-build six times. All 12 second claims were allowed on the other PC. Change the script to expect a refusal from the repaired build. 2. Make begin and files add refuse a path that another session's open task lists. Name the task holding it. Check globs and renamed paths. 3. Keep adopt, release and an explicit owner decision to share working. 4. Test two sessions claiming at once. Repeat three times. 5. Run the suite and the step comparison.

## Files

- docs/harness-investigation/build/exclusive-claims.md (+381 -0, 381 lines)
- harness/scripts/hooks/task-gate.js (+21 -23, 238 lines)
- harness/task-system/checkpoint.js (+3 -2, 134 lines)
- harness/task-system/finish-commit.js (+15 -7, 110 lines)
- harness/task-system/lean-board.js (+11 -9, 88 lines)
- harness/task-system/lean.js (+94 -53, 509 lines)
- harness/task-system/queue-claim.js (+5 -3, 126 lines)
- harness/task-system/queue.js (+2 -2, 800 lines)
- harness/task-system/repository-file.js (+46 -0, 46 lines)
- harness/task-system/shared-files.js (+177 -0, 177 lines)
- harness/task-system/task.js (+2 -1, 391 lines)
- harness/task-system/tests/test_claim_patterns.js (+135 -0, 135 lines)
- harness/task-system/tests/test_claimed_names.js (+174 -0, 174 lines)
- harness/task-system/tests/test_close_checkpoint.js (+10 -0, 185 lines)
- harness/task-system/tests/test_exclusive_claims.js (+366 -0, 366 lines)
- harness/task-system/tests/test_finish_scope.js (+107 -0, 107 lines)
- harness/task-system/tests/test_lean_flow.js (+1 -1, 649 lines)
- harness/task-system/tests/test_lean_owner.js (+15 -5, 216 lines)
- harness/task-system/tests/test_live_queue_regressions.js (+2 -2, 118 lines)
- harness/task-system/tests/test_lock_retry.js (+8 -4, 26 lines)
- harness/tools/dispatch.cjs (+6 -9, 336 lines)
- tools/redesign/8-conductor/delegation-rehearsal.cjs (+20 -10, 180 lines)

## Checked

- `node tools/redesign/8-conductor/delegation-rehearsal.cjs private/core-join -> exit 0, installed dev allowed 6 of 6 second claims and build 239d162 refused 6 of 6; node tools/redesign/run-harness-tests.cjs . -> exit 0, 499 of 502 passed, 3 skipped`
- verdict: adopted (adopt if: All six second claims on the repaired build are refused before a record opens. The six on installed dev still show the fault. The first writer keeps the file. Takeover and release still work. The suite and step comparison pass.); result docs/harness-investigation/build/exclusive-claims.md sha256 6fb9ad5d597c; row in task_list/results.jsonl. Commit docs/harness-investigation/build/exclusive-claims.md with the work: an item that needs this result starts once it is committed
- cost: 216 min from begin to finish; Claude tokens priced as 33,369,357 input tokens (input ×1: 1,519; cache write ×1.25: 11,129,104, ×2: 0; cache read ×0.1: 133,942,233; output ×5: 1,212,447); 1 session
- tests the diff adds: harness/task-system/tests/test_claim_patterns.js::a claim on , harness/task-system/tests/test_claim_patterns.js::the write hook agrees about , harness/task-system/tests/test_claim_patterns.js::two patterns conflict when some file fits both, and only then, harness/task-system/tests/test_claim_patterns.js::a folder on disk is not also a file, harness/task-system/tests/test_claim_patterns.js::finish commits a claimed file without an extension that it deleted, harness/task-system/tests/test_claim_patterns.js::a plain name is closer than any pattern, and a longer pattern than a shorter one, harness/task-system/tests/test_claim_patterns.js::finish commits what its pattern names, less a file another task names plainly, harness/task-system/tests/test_claim_patterns.js::a rename inside a folder that a pattern reaches stays with its holder, and 33 more
- new duplicate blocks: 0
- complexity share (functions over 10): 0.44 (was 0.45)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 2 in 3107 words: same-opening "the", same-opening "the"
- repo structure, begin → now: code files 278 → 292; lines 37,816 → 40,749; median length 96 → 99; 90th percentile length 280; over 400 lines 16 → 18; over 800 lines 1; deepest folder level 4; lines in repeated 6-line blocks 887 → 900; internal imports 417 → 448; import cycles 0 → 1; largest harness/scripts/lib/install-lifecycle.js (1,209 lines); fullest folder harness/task-system/tests (58 code files); most imported harness/task-system/tests/queue-fixture.js (by 40 files)
- repo repetition counts matching lines across the checkout. The duplicate check needs 6 meaningful added lines in one run.
- also changed, not this task's: 42 files (not judged)

## Left over

Helpers under one session id are not separated. A session can still write one file without claiming it. The board note claims-after-freeze holds the later ideas.
