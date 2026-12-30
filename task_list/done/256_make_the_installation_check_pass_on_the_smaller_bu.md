---
id: "256"
title: Make the installation check pass on the smaller build
usage_receipt: 29715ed77c56c1478b79a089b0681de8768691ff4ff552cfe651326ad8cda2c4
status: done
session: 458865af-8c39-43a9-8888-fd00ede82cb0
item: fix-validate
files:
  - harness/optional/validate.cjs
  - docs/harness-investigation/build/fix-validate.md
created: 2026-12-30
---
# Make the installation check pass on the smaller build

## Goal

Can a clean install of the smaller build be checked from start to finish?

Adopt if: Validation reports pass in a clean clone and home. A planted fault still fails it. Uninstall restores the earlier files. The suite passes.

## Plan

1. In a Git clone with a disposable home run node tools/install.cjs then node optional/validate.cjs from harness/. Reproduce the failure. It fails on 019c080 where a second write returned 0 and the check expected 2. It fails differently on 2f06f5c. 2. Decide for each failure whether the check is out of date or the build is wrong. Commit b87945c changed first-write counting. 3. Fix one cause at a time. 4. Repeat install, validate and uninstall for both clients. Confirm CI runs the same steps.

## Files

- docs/harness-investigation/build/fix-validate.md (+101 -0, 101 lines)
- harness/optional/validate.cjs (+14 -3, 209 lines)

## Checked

- `node optional/validate.cjs in a clean clone of 9dfb49b with a seeded scratch home -> exit 0, 23 checks; uninstall restored all 20 earlier entries; six planted faults each exited 1; run-harness-tests.cjs -> exit 0, 410 tests, 408 passed, 2 skipped; optional tests -> 28 passed`
- verdict: adopted (adopt if: Validation reports pass in a clean clone and home. A planted fault still fails it. Uninstall restores the earlier files. The suite passes.); result docs/harness-investigation/build/fix-validate.md sha256 7dce03bd2dc3; row in task_list/results.jsonl. Commit docs/harness-investigation/build/fix-validate.md with the work: an item that needs this result starts once it is committed
- cost: 15 min from begin to finish; Claude tokens priced as 3,039,482 input tokens (input ×1: 243; cache write ×1.25: 814,574, ×2: 0; cache read ×0.1: 11,031,768; output ×5: 183,569); 1 session
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): 0 (was 0)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 1 in 823 words: same-opening "the"
- repo structure, begin → now: code files 278 → 281; lines 37,816 → 38,440; median length 96 → 97; 90th percentile length 280 → 263; over 400 lines 16; over 800 lines 1; deepest folder level 4; lines in repeated 6-line blocks 887; internal imports 417 → 420; import cycles 0; largest harness/scripts/lib/install-lifecycle.js (1,209 lines); fullest folder harness/task-system/tests (52 code files); most imported harness/task-system/tests/queue-fixture.js (by 35 files)
- also changed, not this task's: 9 files (not judged)

## Left over

Validation still passes when hooks are removed from .claude/settings.json, when .codex/hooks.json is deleted, or when project_doc_max_bytes is gone from config.toml. The parent has the same gap; queue item validate-settings covers it. The change has not run on Linux or macOS. CI on Windows and macOS fails earlier, in Harness tests.
