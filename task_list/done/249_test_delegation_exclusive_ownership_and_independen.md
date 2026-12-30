---
id: "249"
title: Test delegation, exclusive ownership and independent acceptance
status: done
session: 01a2c71b-7604-76a0-9648-eec90aa27a35
item: delegation-rehearsal
files:
  - docs/harness-investigation/build/delegation-rehearsal.md
  - tools/redesign/8-conductor/delegation-rehearsal.cjs
created: 2026-12-30
---
# Test delegation, exclusive ownership and independent acceptance

## Goal

Can a second writer or a misleading local pass defeat the proposed workflow?

Adopt if: The independent check detects every unsafe transition and verifies safe alternatives. No second writer, lost draft or false pass. Retain the simpler workflow and exclude each unproved route until live evidence exists.

## Plan

1. Zero benchmark calls. Run node tools/redesign/8-conductor/cases.test.cjs and node --test tools/redesign/practice/grade.test.cjs. Compare actual runner hashes with trial-plan. Use isolated scratch boards. 2. Rehearse independent and overlapping edits, holds, interruption, stale handles, missing child bills, unused returns and a broken joined result. Repeat timing and ordering three times. 3. Check claims before writes and integrated bytes after release. Record actual versus simulated evidence. Identify a scoped repair or a fresh matched Conductor and route test only if launch controls can be met. Keep the original inconclusive results.

## Files

- docs/harness-investigation/build/delegation-rehearsal.md (+38 -0, 38 lines)
- tools/redesign/8-conductor/delegation-rehearsal.cjs (+170 -0, 170 lines)

## Checked

- `node tools/redesign/8-conductor/delegation-rehearsal.cjs -> exit 0. A competing writer passed the hook. Replacing a synthetic handle throughout escaped detection. The hidden test caught the broken join.`
- verdict: not-adopted (adopt if: The independent check detects every unsafe transition and verifies safe alternatives. No second writer, lost draft or false pass. Retain the simpler workflow and exclude each unproved route until live evidence exists.); result docs/harness-investigation/build/delegation-rehearsal.md sha256 8ff32399640a; row in task_list/results.jsonl. Commit docs/harness-investigation/build/delegation-rehearsal.md with the work: an item that needs this result starts once it is committed
- cost: 8 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): 0 (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 761 words
- repo structure, begin → now: code files 328 → 329; lines 48,994 → 49,254; median length 100; 90th percentile length 298 → 299; over 400 lines 24; over 800 lines 4; deepest folder level 5; lines in repeated 6-line blocks 1,233; internal imports 421 → 427; import cycles 1; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)
- also changed, not this task's: 10 files (not judged)

## Left over

Test exclusive claims and verify current host assignments independently. Keep the simpler workflow until isolation and full billing are proved.
