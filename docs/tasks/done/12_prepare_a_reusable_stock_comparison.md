---
id: "12"
title: Prepare a reusable stock comparison
status: done
session: 01a27174-790a-7123-9d0b-62652fc94ee5
item: n13-stock
files:
  - study/stock.cjs
  - study/stock.test.cjs
created: 2026-12-13
---
# Prepare a reusable stock comparison

## Goal

Validate a synthetic schedule, fair non-native evidence and separate routing trials. Freeze requirements and budget assumptions without launching clients.

Adopt if: Eight distinct stock cells. No live launch. Replay handles missing and changed instruments.

## Plan

1. Use ../../docs/harness-investigation/next-stage.md, item n13-stock. Allow 20 minutes. 2. Work offline here only and add the discriminating control. 3. Check with node --test study/stock.test.cjs plus the new regression. Record outcome and limits.

## Files

- study/stock.cjs (+37 -0, 37 lines)
- study/stock.test.cjs (+41 -0, 41 lines)

## Checked

- `node --test --test-timeout=120000 study/stock.test.cjs -> exit 0`
- verdict: adopted (adopt if: Eight distinct stock cells. No live launch. Replay handles missing and changed instruments.); result docs/tasks/checks/12.json sha256 bd74fc1713da; row in docs/tasks/results.jsonl. Commit docs/tasks/checks/12.json with the work: an item that needs this result starts once it is committed
- cost: 0 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: study/stock.test.cjs::eight serial stock cells, three passes, no live work and separate instruments, study/stock.test.cjs::stock can use files, claims alone and premature release fail, study/stock.test.cjs::only matched complete controls within the proposed drift limit are reusable
- new duplicate blocks: 0
- complexity share (functions over 10): 0 (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 113 words
- repo structure, begin → now: code files 414 → 416; lines 56,553 → 56,631; median length 89; 90th percentile length 276; over 400 lines 25; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,757; internal imports 525 → 526; import cycles 3; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/tests/queue-fixture.js (by 25 files)

## Left over

Five minutes each means 40 worker minutes per pass and 120 for three. Builds, fixture trees, prices, cap and approval remain open.
