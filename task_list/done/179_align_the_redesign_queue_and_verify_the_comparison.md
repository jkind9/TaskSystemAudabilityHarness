---
id: "179"
title: Align the redesign queue and verify the comparison evidence
status: done
session: 01a2a4bd-c70a-7f72-a2b3-83b368cb4efc
files:
  - PROJECT_PLAN.md
  - task_list/queue/RULES.md
  - tools/redesign/gate/README.md
  - tools/redesign/gate/judge.cjs
  - tools/redesign/gate/gate.test.cjs
  - tools/redesign/gate/measure.cjs
  - tools/redesign/gate/scenario.cjs
  - tools/redesign/3-code/measure.cjs
  - tools/redesign/4-long-work/check.cjs
  - tools/redesign/5-records/check.cjs
  - tools/redesign/6-changing-queue/check.cjs
  - tools/redesign/7-flows/check.cjs
  - tools/discern/coding.cjs
  - tools/discern/worker.cjs
  - docs/harness-investigation/redesign/orchestrator.md
  - tools/discern/codex.cjs
  - tools/discern/tests/coding.test.cjs
  - tools/redesign/gate/evidence.cjs
  - tools/redesign/gate/evidence.test.cjs
  - task_list/queue/build-setup.md
  - task_list/queue/build-links-replay.md
  - task_list/queue/build-reports-read.md
  - task_list/queue/build-boards.md
  - task_list/queue/gate-text.md
  - task_list/queue/gate-setup.md
  - task_list/queue/gate-answers.md
  - task_list/queue/gate-reading.md
  - task_list/queue/gate-coding.md
  - task_list/queue/gate-decision.md
  - task_list/queue/build-lists.md
  - task_list/queue/build-hold.md
  - tools/redesign/run-harness-tests.cjs
  - task_list/queue/r2-analysis.md
  - task_list/queue/build-messages.md
  - task_list/queue/build-scan.md
  - task_list/queue/build-reports.md
  - task_list/queue/build-resume.md
  - task_list/queue/build-flatten.md
  - tools/redesign/2-language/check.cjs
created: 2026-12-23
---
# Align the redesign queue and verify the comparison evidence

## Goal

Keep the paused work traceable and compare the intended builds on matched evidence.

## Plan

1. Check the queue, reports and limits against the runners. 2. Repair evidence checks and document the owner holds. 3. Test with local fixtures and prepare the orchestrator prompt.

## Files

- PROJECT_PLAN.md (+22 -18, 120 lines)
- docs/harness-investigation/redesign/orchestrator.md (+19 -0, 19 lines)
- tools/discern/codex.cjs (+2 -1, 115 lines)
- tools/discern/coding.cjs (+16 -3, 165 lines)
- tools/discern/tests/coding.test.cjs (+35 -1, 74 lines)
- tools/discern/worker.cjs (+5 -1, 351 lines)
- tools/redesign/2-language/check.cjs (+3 -1, 46 lines)
- tools/redesign/3-code/measure.cjs (+3 -2, 36 lines)
- tools/redesign/4-long-work/check.cjs (+3 -2, 103 lines)
- tools/redesign/5-records/check.cjs (+19 -9, 110 lines)
- tools/redesign/6-changing-queue/check.cjs (+30 -13, 89 lines)
- tools/redesign/7-flows/check.cjs (+10 -2, 91 lines)
- tools/redesign/gate/README.md (+86 -39, 107 lines)
- tools/redesign/gate/evidence.cjs (+64 -0, 64 lines)
- tools/redesign/gate/gate.test.cjs (+66 -19, 170 lines)
- tools/redesign/gate/judge.cjs (+73 -24, 168 lines)
- tools/redesign/gate/measure.cjs (+2 -1, 65 lines)
- tools/redesign/gate/scenario.cjs (+6 -5, 91 lines)
- tools/redesign/run-harness-tests.cjs (+1 -1, 66 lines)

## Checked

- `node --test tools/redesign/gate/gate.test.cjs tools/discern/tests/*.test.cjs -> 65 passed, 1 optional Superpowers check excluded, zero failures. Scratch queue release and next -> build-setup first, r2-analysis blocked. node tools/redesign/gate/gate.cjs c423e6b 1c82b25 --final -> expected STOP, dev 12 of 13, start 10 of 13. Archived fixtures -> 4 wording pairs matched, scan depth 4 to 2, 10 queue cases repeated three times. Citation fixtures passed. Private replay exited 2. The recovery and load checks exposed the expected missing page reminder and duplicate ID.`
- cost: 14 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: tools/discern/tests/coding.test.cjs::a retry preserves the first grading failure and leaves valid grades alone, tools/discern/tests/coding.test.cjs::Codex loads the queue guide only when the build supplies it, tools/redesign/gate/gate.test.cjs::uneven passes, invalid scores and partial meters cannot produce a win
- new duplicate blocks: 0
- complexity share (functions over 10): 0.26 (was 0.16)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 1 in 2151 words: same-opening "the"
- repo structure, begin → now: code files 356 → 357; lines 62,421 → 62,674; median length 114; 90th percentile length 431; over 400 lines 41; over 800 lines 7; deepest folder level 9; lines in repeated 6-line blocks 9,271; internal imports 372 → 378; import cycles 1; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)

## Left over

The live queue remains paused for the four old decisions and release. The first PC holds the 85 records and benchmark setup. The owner must time the reports, approve campaign spending and read the blind pairs. The live harness was unchanged. No paid run, commit, install or merge.
