---
id: "24"
title: Catch false success and show the decisive check
status: done
session: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
item: i01-proof
files:
  - harness/task-system/verified-check.js
  - harness/task-system/check-output.js
  - harness/task-system/tests/test_candidate_proof.js
  - harness/task-system/tests/queue-fixture.js
  - harness/task-system/lean-board.js
  - harness/task-system/tests/test_verified_check.js
created: 2026-12-14
---
# Catch false success and show the decisive check

## In plain English

A command can exit successfully with a broken comparison. Check the recorded values and test counts. Preserve the full proof when the task stays open.

Before the change, both new controls failed. Now a broken comparison, an empty list and an all-skipped run keep the task open. Full failed checks survive with a hash. Passing Node text can be read in a shorter form. Only recognized check formats carry counts. A passing check covers the declared inputs. Real model savings are unknown.

## Goal

Reject contradictory evidence in the actual finish path. Show what failed even in long logs.

Adopt if: Both false successes stay open. A valid check closes once with an accessible record. A changed record fails.

## Plan

1. Compare broken, empty, successful and unrelated commands with the frozen product. Keep every failure recoverable by hash. Exercise the real queue and ordinary task commands.
2. Run `node --test harness/task-system/tests/test_candidate_proof.js harness/task-system/tests/test_verified_check.js` and related checks. Compare against the unchanged baseline.
3. Save the evidence and commit locally.

## Files

- harness/task-system/check-output.js (+52 -15, 73 lines)
- harness/task-system/tests/test_candidate_proof.js (+60 -0, 60 lines)
- harness/task-system/verified-check.js (+22 -18, 181 lines)

## Checked

- `node --test --test-concurrency=3 --test-reporter=spec harness/task-system/tests/test_candidate_proof.js harness/task-system/tests/test_verified_check.js -> exit 0`
- verdict: adopted (adopt if: Both false successes stay open. A valid check closes once with an accessible record. A changed record fails.); result docs/tasks/checks/24.json sha256 45ad2da1986a; row in docs/tasks/results.jsonl. Commit docs/tasks/checks/24.json with the work: an item that needs this result starts once it is committed
- cost: 2 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_candidate_proof.js::a zero exit cannot hide an empty comparison or a broken caller in a queue, harness/task-system/tests/test_candidate_proof.js::Node checks retain skipped cases and diagnostics and expose a shorter record
- new duplicate blocks: 0
- complexity share (functions over 10): 0.57 (was 0.55)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 164 words
- repo structure, begin → now: code files 440 → 441; lines 57,769 → 57,870; median length 88; 90th percentile length 269; over 400 lines 25; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,785 → 3,791; internal imports 557 → 560; import cycles 3; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/tests/queue-fixture.js (by 29 files)
- repo repetition counts matching lines across the checkout. The duplicate check needs 6 meaningful added lines in one run.

## Left over

Only recognized check formats carry counts. A passing check covers the declared inputs. Real model savings are unknown.
