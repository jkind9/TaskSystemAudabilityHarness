---
id: "232"
title: Test the graders before testing models
status: done
session: 01a2c6b4-bb20-7d43-b72f-a598427977eb
item: grader-proof
files:
  - docs/harness-investigation/build/grader-proof.md
  - tools/redesign/practice/grade.cjs
  - tools/redesign/practice/meter.cjs
  - tools/redesign/practice/rehearse.cjs
  - tools/redesign/practice/grade.test.cjs
  - tools/redesign/practice/schedule.cjs
  - tools/redesign/8-conductor/practice.test.cjs
created: 2026-12-30
---
# Test the graders before testing models

## Goal

Show that the checks catch bad outcomes and accept alternative correct work.

Adopt if: Each grader accepts valid alternatives and rejects planted faults. No hidden answer reaches a builder. A clean rehearsal verifies counts and meters.

## Plan

1. Run node tools/redesign/8-conductor/cases.test.cjs and node --test tools/redesign/gate/audit.test.cjs. 2. Add missing fixtures and runnable graders from benchmark-plan. Plant wrong, stale, omitted, contradictory and valid alternatives. 3. Rehearse the full schedule without model calls. Record exact commands and hashes.

## Files

- docs/harness-investigation/build/grader-proof.md (+73 -0, 73 lines)
- tools/redesign/8-conductor/practice.test.cjs (+43 -0, 43 lines)
- tools/redesign/practice/grade.cjs (+131 -0, 131 lines)
- tools/redesign/practice/grade.test.cjs (+251 -0, 251 lines)
- tools/redesign/practice/meter.cjs (+99 -0, 99 lines)
- tools/redesign/practice/rehearse.cjs (+84 -0, 84 lines)
- tools/redesign/practice/schedule.cjs (+96 -0, 96 lines)

## Checked

- `node tools/redesign/practice/rehearse.cjs docs/harness-investigation/build/grader-proof.md -> exit 0`
- verdict: adopted (adopt if: Each grader accepts valid alternatives and rejects planted faults. No hidden answer reaches a builder. A clean rehearsal verifies counts and meters.); result task_list/checks/232.json sha256 119caa201b5e; row in task_list/results.jsonl. Commit task_list/checks/232.json with the work: an item that needs this result starts once it is committed
- cost: 16 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: tools/redesign/practice/grade.test.cjs::language reports and independent answers on four histories, tools/redesign/practice/grade.test.cjs::everyday code and maintenance through the process entry point, tools/redesign/practice/grade.test.cjs::replay distinguishes missing, wrong and stale evidence after the last edit, tools/redesign/practice/grade.test.cjs::handoff needs an observed job and a used edit followed by the joined check, tools/redesign/practice/grade.test.cjs::shortages and interrupted work, three repeats in either direction, tools/redesign/practice/grade.test.cjs::meter joins receipts in both directions and charges failures, retries and exclusions, tools/redesign/practice/grade.test.cjs::all slots are distinct, balanced and metered at the planned caps
- new duplicate blocks: 0
- complexity share (functions over 10): 0.09 (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 1 in 1077 words: same-opening "the"
- repo structure, begin → now: code files 313 → 320; lines 47,070 → 47,883; median length 100 → 99; 90th percentile length 299 → 296; over 400 lines 24; over 800 lines 4; deepest folder level 5; lines in repeated 6-line blocks 1,227; internal imports 390 → 405; import cycles 1; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)
- also changed, not this task's: 4 files (not judged)

## Left over

Seal fresh inputs independently. Verify real host receipts, billing and runner isolation before launch. The fixed action order cannot grade arbitrary live timing.
