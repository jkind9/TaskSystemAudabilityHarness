---
id: "240"
title: Preserve the original practice stopping rule
status: done
session: 01a2c6b4-bb20-7d43-b72f-a598427977eb
item: practice-compat
files:
  - docs/harness-investigation/build/practice-compat.md
  - tools/discern/meter.cjs
  - tools/discern/tests/meter.test.cjs
created: 2026-12-30
---
# Preserve the original practice stopping rule

## Goal

Does the new check confuse a launch cutoff with a guaranteed maximum? Preserve the original practice contract without losing charge accounting. Offline only.

Adopt if: The documented practice commands have a usable dispatch path with known charges and explicit caps. Bound-aware workers still reserve upfront. No launch or extra allowance is authorised.

## Plan

1. Compare the two inherited practice briefs and README with the code before and after practice-meter. 2. Preserve the original start cutoff for legacy commands, including renamed equivalents. Keep strict reservations when an actual bound exists. Keep the historical analysis unchanged. 3. Verify incomplete usage and quota still halt the pool, no job starts after the cutoff, late charges are reported, and previous regression cases still pass. Keep the live hold.

## Files

- docs/harness-investigation/build/practice-compat.md (+22 -0, 22 lines)
- tools/discern/meter.cjs (+10 -3, 131 lines)
- tools/discern/tests/meter.test.cjs (+45 -9, 298 lines)

## Checked

- `node --test --test-reporter=spec 'tools/discern/tests/*.test.cjs' -> exit 0`
- verdict: adopted (adopt if: The documented practice commands have a usable dispatch path with known charges and explicit caps. Bound-aware workers still reserve upfront. No launch or extra allowance is authorised.); result task_list/checks/240.json sha256 d90ec6c8cf0c; row in task_list/results.jsonl. Commit task_list/checks/240.json with the work: an item that needs this result starts once it is committed
- cost: 3 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): 0.45 (was 0.42)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 497 words
- repo structure, begin → now: code files 321; lines 48,192 → 48,235; median length 100; 90th percentile length 296 → 298; over 400 lines 24; over 800 lines 4; deepest folder level 5; lines in repeated 6-line blocks 1,233; internal imports 412; import cycles 1; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)
- also changed, not this task's: 2 files (not judged)

## Left over

Keep the live holds. Check worker setup and provider allowance before authorised practice.
