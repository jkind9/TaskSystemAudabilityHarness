---
id: "05"
title: Tie ordinary checks to the files people receive
status: done
session: 01a273d4-21e6-7312-8801-9d140959a32e
item: r06-proof
files:
  - harness/task-system/lean.js
  - harness/task-system/verified-check.js
  - harness/core/AGENTS.md
  - harness/task-system/tests/test_verified_check.js
  - harness/task-system/tests/test_lean_flow.js
created: 2026-12-14
---
# Tie ordinary checks to the files people receive

## Goal

Make verification usable once and distinguish current proof from an old pass.

Adopt if: A meaningful passing check runs once. Wrong, missing and stale evidence cannot count as current. Simple tasks keep their existing path.

## Plan

1. Try two callers, an alternative repair, a broken caller, empty proof and a later edit. 2. Record invocation, folder, purpose, inputs, child exit and omissions. Check working and committed bytes including Windows line endings. 3. Run node --test harness/task-system/tests/test_verified_check.js harness/task-system/tests/test_lean_flow.js on fresh fixtures.

## Files

- harness/core/AGENTS.md (+2 -0, 75 lines)
- harness/task-system/lean.js (+8 -2, 418 lines)
- harness/task-system/tests/test_verified_check.js (+96 -0, 212 lines)
- harness/task-system/verified-check.js (+80 -19, 175 lines)

## Checked

- `node --test --test-concurrency=4 --test-reporter=spec harness/task-system/tests/test_verified_check.js harness/task-system/tests/test_lean_flow.js -> exit 0`
- verdict: adopted (adopt if: A meaningful passing check runs once. Wrong, missing and stale evidence cannot count as current. Simple tasks keep their existing path.); result docs/tasks/checks/05.json sha256 62ed1987982f; row in docs/tasks/results.jsonl. Commit docs/tasks/checks/05.json with the work: an item that needs this result starts once it is committed
- cost: 2 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_verified_check.js::ordinary run rejects empty proof and a broken caller, then checks the delivered revision, harness/task-system/tests/test_verified_check.js::ordinary run rejects a discrepancy even when the process exits zero, harness/task-system/tests/test_verified_check.js::the finished record and both caller results travel across Windows line endings, harness/task-system/tests/test_verified_check.js::missing inputs or an unlisted proof script cannot certify ordinary work
- new duplicate blocks: 0
- complexity share (functions over 10): 0.51 (was 0.48)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 224 words
- repo structure, begin → now: code files 402; lines 55,965 → 56,128; median length 92; 90th percentile length 282; over 400 lines 25; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,757; internal imports 521 → 522; import cycles 3; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/lean-board.js (by 24 files)

## Left over

The check trusts the script and covers only listed inputs. Keep private values out of the output.
