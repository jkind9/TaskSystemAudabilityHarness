---
id: "04"
title: Bound closure and prove readiness
status: done
session: 01a27174-790a-7123-9d0b-62652fc94ee5
item: n05-closure
files:
  - harness/task-system/lean.js
  - harness/task-system/tests/test_lean_checks.js
  - harness/checks/deadcode.cjs
  - harness/checks/run.cjs
  - harness/checks/baseline.cjs
  - harness/checks/complexity.cjs
created: 2026-12-13
---
# Bound closure and prove readiness

## Goal

Reproduce delayed baseline and stalled analyzer in disposable fixtures. Preserve required gates and mark skips and unavailable checks explicitly.

Adopt if: No early ready signal, orphan or false pass. Retry preserves prior work.

## Plan

1. Use ../../docs/harness-investigation/next-stage.md, item n05-closure. Allow 35 minutes. 2. Work offline here only and add the discriminating control. 3. Check with node --test harness/task-system/tests/test_lean_checks.js plus the new regression. Record outcome and limits.

## Files

- harness/checks/complexity.cjs (+2 -1, 145 lines)
- harness/checks/deadcode.cjs (+8 -1, 52 lines)
- harness/task-system/lean.js (+12 -5, 407 lines)
- harness/task-system/tests/test_lean_checks.js (+70 -0, 199 lines)

## Checked

- `node --test --test-timeout=120000 harness/task-system/tests/test_lean_checks.js -> exit 0`
- verdict: adopted (adopt if: No early ready signal, orphan or false pass. Retry preserves prior work.); result docs/tasks/checks/04.json sha256 96bbdb55f31c; row in docs/tasks/results.jsonl. Commit docs/tasks/checks/04.json with the work: an item that needs this result starts once it is committed
- cost: 2 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_lean_checks.js::closure timing reports begin only after a delayed baseline, harness/task-system/tests/test_lean_checks.js::closure timing marks a stalled analyzer, reaps it and permits a fresh score, harness/task-system/tests/test_lean_checks.js::closure timing refuses adoption without a baseline and leaves the claim for retry, harness/task-system/tests/test_lean_checks.js::unavailable dead code checks cannot report zero findings
- new duplicate blocks: 0
- complexity share (functions over 10): 0.41 (was 0.43)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 135 words
- repo structure, begin → now: code files 403; lines 55,711 → 55,796; median length 92; 90th percentile length 279; over 400 lines 24 → 25; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,757; internal imports 512 → 513; import cycles 3; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

Only a direct child was checked. Optional tools may be unavailable. No process tree guarantee.
