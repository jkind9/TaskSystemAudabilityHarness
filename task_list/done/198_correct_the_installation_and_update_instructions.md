---
id: "198"
title: Correct the installation and update instructions
status: done
session: 01a2a92b-341d-7a80-a925-eee8d35020a9
item: fix-install-guide
files:
  - docs/harness-investigation/build/fix-install-guide.md
  - private/redesign-build/README.md
created: 2026-12-26
---
# Correct the installation and update instructions

## Goal

Correct the installation and update instructions

Adopt if: The trial guide points to existing scripts and accurately describes validation and the reduced package. The offline validator and all step checks pass.

## Plan

1. Check the active instructions in both READMEs. 2. Point the installer guide to optional/validate.cjs. 3. Test the command offline in a disposable copy.

## Files

- docs/harness-investigation/build/fix-install-guide.md (+97 -0, 97 lines)

## Checked

- `node optional/validate.cjs -> 22 checks on install and update in all three disposable homes. Both comparisons passed.`
- verdict: adopted (adopt if: The trial guide points to existing scripts and accurately describes validation and the reduced package. The offline validator and all step checks pass.); result docs/harness-investigation/build/fix-install-guide.md sha256 5f85f1d57e29; row in task_list/results.jsonl. Commit docs/harness-investigation/build/fix-install-guide.md with the work: an item that needs this result starts once it is committed
- cost: 3 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 250 words
- repo structure, begin → now: code files 357; lines 62,674; median length 114; 90th percentile length 431; over 400 lines 41; over 800 lines 7; deepest folder level 9; lines in repeated 6-line blocks 9,271; internal imports 378; import cycles 1; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)

## Left over

No live installation. Separate-folder upgrades still need the style repair.
