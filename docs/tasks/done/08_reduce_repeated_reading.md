---
id: "08"
title: Reduce repeated reading
status: done
session: 01a27174-790a-7123-9d0b-62652fc94ee5
item: n09-context
files:
  - study/context.cjs
  - study/context.test.cjs
  - study/style.cjs
  - harness/task-system/board-context.js
  - harness/task-system/tests/queue-fixture.js
created: 2026-12-13
---
# Reduce repeated reading

## Goal

Compare full output with bounded observations and targeted reference lookup. Measure bytes and retrieval on first use, repeat and restart.

Adopt if: Zero unchanged board text. The omitted failure and moved reference remain recoverable.

## Plan

1. Use ../../docs/harness-investigation/next-stage.md, item n09-context. Allow 25 minutes. 2. Work offline here only and add the discriminating control. 3. Check with node --test study/context.test.cjs plus the new regression. Record outcome and limits.

## Files

- study/context.cjs (+20 -0, 20 lines)
- study/context.test.cjs (+58 -0, 58 lines)

## Checked

- `node --test --test-timeout=120000 study/context.test.cjs -> exit 0`
- verdict: adopted (adopt if: Zero unchanged board text. The omitted failure and moved reference remain recoverable.); result docs/tasks/checks/08.json sha256 f7b7cc4e6635; row in docs/tasks/results.jsonl. Commit docs/tasks/checks/08.json with the work: an item that needs this result starts once it is committed
- cost: 0 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: study/context.test.cjs::a clipped preview alone loses the failure, and a stale pointer fails closed, study/context.test.cjs::two by two replay charges lookups and restores the rule on restart
- new duplicate blocks: 0
- complexity share (functions over 10): 0 (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 123 words
- repo structure, begin → now: code files 406 → 408; lines 56,075 → 56,153; median length 90; 90th percentile length 279; over 400 lines 25; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,757; internal imports 517 → 521; import cycles 3; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/tests/queue-fixture.js (by 25 files)

## Left over

Synthetic logs and in-memory retrieval only. No conversion to tokens, time or money.
