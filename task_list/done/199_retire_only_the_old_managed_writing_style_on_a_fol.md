---
id: "199"
title: Retire only the old managed writing style on a folder change
status: done
session: 01a2a92b-341d-7a80-a925-eee8d35020a9
item: fix-style-upgrade
files:
  - docs/harness-investigation/build/fix-style-upgrade.md
  - private/redesign-build/harness/tools/install.cjs
  - private/redesign-build/harness/task-system/tests/test_install_profile.js
created: 2026-12-26
---
# Retire only the old managed writing style on a folder change

## Goal

Retire only the old managed writing style on a folder change

Adopt if: Both previous builds upgrade in separate folders without a stale managed style. Keep personal choices and restore the earlier setup on removal. Check claims against saved files.

## Plan

1. Reproduce with distinct records in scratch homes. 2. Protect owner choices and test reinstall and removal. 3. Repeat upgrades three times. Retain failures and check unrelated settings.

## Files

- docs/harness-investigation/build/fix-style-upgrade.md (+142 -0, 142 lines)

## Checked

- `node --test private/redesign-build/harness/task-system/tests/test_install_profile.js and two related files -> 18 passed three times. Both comparisons passed.`
- verdict: adopted (adopt if: Both previous builds upgrade in separate folders without a stale managed style. Keep personal choices and restore the earlier setup on removal. Check claims against saved files.); result docs/harness-investigation/build/fix-style-upgrade.md sha256 ec2aaf588996; row in task_list/results.jsonl. Commit docs/harness-investigation/build/fix-style-upgrade.md with the work: an item that needs this result starts once it is committed
- cost: 10 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 501 words
- repo structure, begin → now: code files 357; lines 62,674; median length 114; 90th percentile length 431; over 400 lines 41; over 800 lines 7; deepest folder level 9; lines in repeated 6-line blocks 9,271; internal imports 378; import cycles 1; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)

## Left over

Keep the prior checkout for rollback, active approvals and any personal style links. Review prior skill preferences before deployment.
