---
id: "176"
title: Consolidate the project plan and documentation
status: done
session: 01a2a433-e322-7850-a9cd-f57b185bbf8a
files:
  - PROJECT_PLAN.md
  - README.md
  - docs/continue-on-another-pc.md
  - docs/harness-investigation/redesign/README.md
  - docs/harness-investigation/redesign/plan.md
  - docs/harness-investigation/next-version-plan.md
  - docs/harness-investigation/next-version/round-2-plan.md
  - docs/benchmark-plan.md
  - docs/qualification.md
  - FOUND_BUGS_FROM_LIVE_SESSIONS.md
  - FINDINGS.md
  - docs/harness-investigation/README.md
  - docs/testing-procedure.md
  - docs/maintenance.md
  - tools/discern/README.md
  - kept-data/MANIFEST.md
created: 2026-12-23
---
# Consolidate the project plan and documentation

## Goal

Give readers one current plan and a short route to the instructions and evidence.

## Plan

1. Check the owner decisions, queue hold, build and study inputs. 2. Consolidate the plan and label old guidance. 3. Check local links, facts and patch compatibility.

## Files

- PROJECT_PLAN.md (+60 -255, 98 lines)

## Checked

- `node tools/redesign/run-harness-tests.cjs . -> 442 passed and 2 skipped in the scratch checkout without 697 files. The patched base passed 448 with 2 skipped. Keeping 47 more files preserved all 62 result paths. All 24 plan links resolved.` (no check named; accepted after one refusal)
- cost: 11 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 786 words
- repo structure, begin → now: code files 629; lines 90,721; median length 100; 90th percentile length 309; over 400 lines 44; over 800 lines 7; deepest folder level 9; lines in repeated 6-line blocks 11,949; internal imports 963; import cycles 7; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

No deletions made. The old queue stays paused. Private runs were unavailable. Changing copied-code checks and switching the live build await owner decisions.
