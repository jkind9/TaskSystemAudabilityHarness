---
id: "05"
title: Check what each shorter version contributes
status: done
session: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
item: p06-matrix
files:
  - study/layout.test.cjs
  - study/logs.test.cjs
  - study/guide.cjs
  - study/guide.test.cjs
  - harness/task-system/check-output.js
  - harness/skills/experiment-queue/SKILL.md
  - harness/core/AGENTS.md
created: 2026-12-14
---
# Check what each shorter version contributes

## In plain English

A shorter message may force a second lookup. Compare all four combinations and count every lookup. Keep only changes with a benefit of their own.

Each change reduced returned bytes alone and in combination. The same four outcomes survived reversed order and two full failure lookups. The local simulation includes full instructions on each control read. No native token saving has been established.

## Goal

Test interaction between output length and instruction loading after both isolated checks.

Adopt if: Each retained change passed alone, has a positive incremental byte reduction on equivalent work and loses zero checks, facts or evidence. Ties keep the simpler layout.

## Plan

1. Freeze matched first reads, unchanged repeats, corrections and restarts on the same ordinary and queued cases. Compare full/full, full/short, targeted/full and targeted/short procedures and logs.
2. Run `node --test study/layout.test.cjs study/logs.test.cjs study/guide.test.cjs`. Exchange labels, remove each change in turn and retain individual costs and failures. Exclude unsafe variants from combination.
3. Report bytes by channel, time, lookups, required facts and omissions. Use the simplest qualifying layout or retain the original. Defer token claims to complete meters.

Estimate: 25 min offline.

## Files

- study/layout.test.cjs (+66 -0, 66 lines)

## Checked

- `node --test --test-concurrency=2 --test-reporter=spec study/layout.test.cjs study/logs.test.cjs study/guide.test.cjs -> exit 0`
- verdict: adopted (adopt if: Each retained change passed alone, has a positive incremental byte reduction on equivalent work and loses zero checks, facts or evidence. Ties keep the simpler layout.); result docs/tasks/checks/05.json sha256 377abf6acd62; row in docs/tasks/results.jsonl. Commit docs/tasks/checks/05.json with the work: an item that needs this result starts once it is committed
- cost: 1 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: study/layout.test.cjs::each component saves bytes after both failure lookups in either order
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 200 words
- repo structure, begin → now: code files 413 → 414; lines 56,685 → 56,751; median length 90 → 89; 90th percentile length 279; over 400 lines 25; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,763; internal imports 528 → 530; import cycles 3; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/lean-board.js (by 25 files)

## Left over

The local simulation includes full instructions on each control read. No native token saving has been established.
