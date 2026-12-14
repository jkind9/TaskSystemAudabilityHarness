---
id: "08"
title: Make the smallest change that preserves both callers
status: done
session: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
item: p09-callers
files:
  - study/callers.test.cjs
  - study/callers.cjs
  - harness/task-system/tests/test_verified_check.js
  - harness/task-system/verified-check.js
  - Reports/p09.txt
created: 2026-12-14
---
# Make the smallest change that preserves both callers

## In plain English

Fixing a missing value on screen can break a valid zero in an export. Exercise both uses through the real interface. Keep the simpler change only when both still work.

Checking the display alone missed both broken exports. Checking both callers found both. Removing the forwarding wrapper preserved all four input cases. No new one-file procedure. A real worker response to the cue remains unmeasured.

## Goal

Test a brief request to identify affected callers and reuse existing code, independently of proof changes.

Adopt if: Both valid repairs pass both interfaces. Every broken caller is detected. The wrapper is removable with unchanged behavior. Zero added one-file steps. Require independent worker evidence before crediting a coding gain.

## Plan

1. Freeze missing display values, zero exports and a second task extending one caller only. Compare fixed dev with one short scope reminder. Keep one-file work free of additional forms and queue steps.
2. Run `node --test study/callers.test.cjs harness/task-system/tests/test_verified_check.js`. Compare an existing helper, a valid alternative, an unnecessary wrapper and a short change that breaks a caller.
3. Count correct outcomes and administrative steps. Name each avoidable construct and prove the simpler equivalent. Do not infer worker improvement from scripted patches.

Estimate: 40 min offline.

## Files

- Reports/p09.txt (+28 -0, 28 lines)
- study/callers.cjs (+17 -0, 17 lines)
- study/callers.test.cjs (+23 -0, 23 lines)

## Checked

- `node --test study/callers.test.cjs harness/task-system/tests/test_verified_check.js -> all checks passed with stable input hashes. See Reports/p09.txt for named results.`
- verdict: measured (adopt if: Both valid repairs pass both interfaces. Every broken caller is detected. The wrapper is removable with unchanged behavior. Zero added one-file steps. Require independent worker evidence before crediting a coding gain.); result Reports/p09.txt sha256 e3d9ba17df52; row in docs/tasks/results.jsonl. Commit Reports/p09.txt with the work: an item that needs this result starts once it is committed
- cost: 1 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: study/callers.test.cjs::the display alone cannot distinguish a broken export from a sound repair
- new duplicate blocks: 0
- complexity share (functions over 10): 0 (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 492 words
- repo structure, begin → now: code files 417 → 419; lines 56,848 → 56,888; median length 89; 90th percentile length 279; over 400 lines 25; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,763; internal imports 533 → 534; import cycles 3; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/lean-board.js (by 25 files)

## Left over

No new one-file procedure. A real worker response to the cue remains unmeasured.
