---
id: "10"
title: Select eligible models using remaining allowances
status: done
session: 01a27174-790a-7123-9d0b-62652fc94ee5
item: n11-route
files:
  - study/route.cjs
  - study/route.test.cjs
created: 2026-12-13
---
# Select eligible models using remaining allowances

## Goal

Build a disabled-by-default offline selector. Replay account windows, stale data, shared reservations and pinned roles. Explain every route and refusal.

Adopt if: Quality and permissions win. No unauthorized fallback, quota double count or invented allowance.

## Plan

1. Use ../../docs/harness-investigation/next-stage.md, item n11-route. Allow 30 minutes. 2. Work offline here only and add the discriminating control. 3. Check with node --test study/route.test.cjs plus the new regression. Record outcome and limits.

## Files

- study/route.cjs (+62 -0, 62 lines)
- study/route.test.cjs (+72 -0, 72 lines)

## Checked

- `node --test --test-timeout=120000 study/route.test.cjs -> exit 0`
- verdict: adopted (adopt if: Quality and permissions win. No unauthorized fallback, quota double count or invented allowance.); result docs/tasks/checks/10.json sha256 15f78aa0383a; row in docs/tasks/results.jsonl. Commit docs/tasks/checks/10.json with the work: an item that needs this result starts once it is committed
- cost: 1 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: study/route.test.cjs::disabled, pinned and active assignments never switch providers, study/route.test.cjs::refusals name missing quality, permission, tools, budget, stale and conflicting windows, study/route.test.cjs::two waiting attempts recheck the same pool and settle only once, study/route.test.cjs::same arrivals under four policies expose the cost and room trade-off
- new duplicate blocks: 0
- complexity share (functions over 10): 0.56 (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 115 words
- repo structure, begin → now: code files 410 → 412; lines 56,291 → 56,425; median length 90 → 89; 90th percentile length 276; over 400 lines 25; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,757; internal imports 523 → 524; import cycles 3; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/tests/queue-fixture.js (by 25 files)

## Left over

Offline percentage forecasts apply equally to both windows. The ledger is in memory. No actual quota, dispatch or performance was measured.
