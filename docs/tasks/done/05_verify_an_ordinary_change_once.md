---
id: "05"
title: Verify an ordinary change once
status: done
session: 01a27174-790a-7123-9d0b-62652fc94ee5
item: n06-ordinary
files:
  - harness/task-system/lean.js
  - harness/task-system/verified-check.js
  - harness/task-system/tests/test_verified_check.js
created: 2026-12-13
---
# Verify an ordinary change once

## Goal

Capture command, child exit, input revision, failures, omissions and purpose. Check two callers and a preserved constraint. Reject stale and empty proof.

Adopt if: Sound alternative passes. Mutated and stale evidence fail. Simple work stays simple.

## Plan

1. Use ../../docs/harness-investigation/next-stage.md, item n06-ordinary. Allow 35 minutes. 2. Work offline here only and add the discriminating control. 3. Check with node --test harness/task-system/tests/test_verified_check.js plus the new regression. Record outcome and limits.

## Files

- harness/task-system/lean.js (+8 -3, 412 lines)
- harness/task-system/tests/test_verified_check.js (+54 -0, 169 lines)
- harness/task-system/verified-check.js (+49 -11, 152 lines)

## Checked

- `node --test --test-timeout=120000 harness/task-system/tests/test_verified_check.js -> exit 0`
- verdict: adopted (adopt if: Sound alternative passes. Mutated and stale evidence fail. Simple work stays simple.); result docs/tasks/checks/05.json sha256 cc0ebce34944; row in docs/tasks/results.jsonl. Commit docs/tasks/checks/05.json with the work: an item that needs this result starts once it is committed
- cost: 2 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_verified_check.js::ordinary run rejects empty proof and a broken caller, then checks the delivered revision, harness/task-system/tests/test_verified_check.js::ordinary run rejects a discrepancy even when the process exits zero
- new duplicate blocks: 0
- complexity share (functions over 10): 0.4 (was 0.41)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 126 words
- repo structure, begin → now: code files 403; lines 55,796 → 55,893; median length 92; 90th percentile length 279; over 400 lines 25; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,757; internal imports 513; import cycles 3; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

Only declared inputs are bound. Trusted scripts report actual and expected values. Historical queue proof is separate from current delivery.
