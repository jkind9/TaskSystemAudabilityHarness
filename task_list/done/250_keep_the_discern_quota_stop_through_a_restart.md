---
id: "250"
title: Keep the DISCERN quota stop through a restart
status: done
session: 01a2c71b-7604-76a0-9648-eec90aa27a35
item: quota-restart
files:
  - tools/discern/meter.cjs
  - tools/discern/tests/meter.test.cjs
  - tools/discern/tests/cost-rehearsal.test.cjs
  - docs/harness-investigation/build/quota-restart.md
  - tools/discern/tests/audit.test.cjs
  - tools/discern/tests/coding.test.cjs
  - tools/discern/tests/discern.test.cjs
  - tools/discern/tests/queue.test.cjs
  - tools/discern/tests/reader.test.cjs
  - tools/discern/tests/review.test.cjs
created: 2026-12-30
---
# Keep the DISCERN quota stop through a restart

## Goal

Can the same campaign stop after quota until allowance is verified, while preserving valid explicit retry and historical limits?

Adopt if: No new job starts from a bare restart after quota or missing usage. Only a separately cleared simulated retry starts and counts both charges exactly once. No real allowance is inferred.

## Plan

1. Reproduce using offline callbacks for coding and quick runs. 2. Retain prior attempts and require evidence of renewed clearance linked to the same plan and refusal before another launch. Never clear missing usage. Preserve historical thresholds, matched retry rules, cap accounting and frozen evidence. 3. Run node --test tools/discern/tests/*.test.cjs with three restart checks and independent verification. Zero model calls. Report unsupported live checks.

## Files

- docs/harness-investigation/build/quota-restart.md (+40 -0, 40 lines)
- tools/discern/meter.cjs (+15 -1, 145 lines)
- tools/discern/tests/cost-rehearsal.test.cjs (+1 -1, 164 lines)
- tools/discern/tests/meter.test.cjs (+51 -8, 341 lines)

## Checked

- `node --test 'tools/discern/tests/*.test.cjs' -> exit 0`
- verdict: adopted (adopt if: No new job starts from a bare restart after quota or missing usage. Only a separately cleared simulated retry starts and counts both charges exactly once. No real allowance is inferred.); result task_list/checks/250.json sha256 2e9132b62e3c; row in task_list/results.jsonl. Commit task_list/checks/250.json with the work: an item that needs this result starts once it is committed
- cost: 5 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): 0.31 (was 0.32)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 1 in 554 words: same-opening "the"
- repo structure, begin → now: code files 329; lines 49,197 → 49,254; median length 100; 90th percentile length 298 → 299; over 400 lines 24; over 800 lines 4; deepest folder level 5; lines in repeated 6-line blocks 1,233; internal imports 427; import cycles 1; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)
- also changed, not this task's: 2 files (not judged)

## Left over

Keep every live launch on hold. Verify actual allowance and team billing independently. Reader and Conductor repairs remain open.
