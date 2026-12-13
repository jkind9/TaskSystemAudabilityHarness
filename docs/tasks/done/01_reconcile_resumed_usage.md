---
id: "01"
title: Reconcile resumed usage
status: done
session: 01a27174-790a-7123-9d0b-62652fc94ee5
item: n02-meter
files:
  - study/meter.test.cjs
  - study/meter.cjs
created: 2026-12-13
---
# Reconcile resumed usage

## Goal

Test a running counter and a reset counter using cases 27 and 28. Distinguish duplicate messages and missing output. Keep official totals untouched.

Adopt if: No missing or double-counted reads on known streams. Ambiguity blocks savings.

## Plan

1. Use ../../docs/harness-investigation/next-stage.md, item n02-meter. Allow 30 minutes. 2. Work offline here only and add the discriminating control. 3. Check with node --test study/meter.test.cjs plus the new regression. Record outcome and limits.

## Files

- study/meter.cjs (+34 -0, 34 lines)
- study/meter.test.cjs (+47 -0, 47 lines)

## Checked

- `node --test --test-timeout=120000 study/meter.test.cjs -> exit 0`
- verdict: adopted (adopt if: No missing or double-counted reads on known streams. Ambiguity blocks savings.); result docs/tasks/checks/01.json sha256 6a4dc4ff5e6d; row in docs/tasks/results.jsonl. Commit docs/tasks/checks/01.json with the work: an item that needs this result starts once it is committed
- cost: 0 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: study/meter.test.cjs::27 continuous and 28 reset reconcile to 34 synthetic requests, study/meter.test.cjs::ambiguous boundary, conflicting repeat, unwitnessed tail and missing output block comparison
- new duplicate blocks: 0
- complexity share (functions over 10): 0.7 (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 111 words
- repo structure, begin → now: code files 399 → 401; lines 55,532 → 55,613; median length 92; 90th percentile length 282 → 279; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,757; internal imports 510 → 511; import cycles 3; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

Synthetic message splits use case 28 totals. The interrupted historical tail remains unknown. No savings claim.
