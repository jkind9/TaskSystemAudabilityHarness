---
id: "14"
title: Keep the selected model through each queue stage
status: done
session: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
item: p15-stage
files:
  - study/stage-choice.cjs
  - study/stage-choice.test.cjs
  - study/choice.cjs
  - harness/task-system/tests/test_queue_routing.js
  - harness/task-system/tests/test_queue_claims.js
created: 2026-12-14
---
# Keep the selected model through each queue stage

## In plain English

Writing and reviewing may need different models. Keep each assignment through a restart. Let a replacement act only after an explicit handover.

Three simulated roles kept their choices after restart. A handover retained the reservation and rejected the prior worker. Conflicts stopped visibly. Trusted serial simulations only. No host was launched or replaced.

## Goal

Extend the checked task assignment to named stages while keeping fixed comparisons available.

Adopt if: All eligible stages have exactly one matching simulated identity. Every conflict and unauthorized replacement blocks visibly. Restart preserves every assignment and reservation. Zero implicit fallback.

## Plan

1. Compare task default, explicit stage choices and an unchanged fixed model across implementation, verification and review. Test conflicting choices and a pending assignment at restart.
2. Run `node --test study/stage-choice.test.cjs harness/task-system/tests/test_queue_routing.js harness/task-system/tests/test_queue_claims.js`. Replay a missing tool, exhausted reservation, false identity, competing claim and authorized transfer.
3. Compare per-stage request, simulated receipt, permissions, attempted or pending state, unspent budget and history. Confirm the prior worker cannot continue after transfer.

Estimate: 35 min offline.

## Files

- study/stage-choice.cjs (+19 -0, 19 lines)
- study/stage-choice.test.cjs (+41 -0, 41 lines)

## Checked

- `node --test --test-concurrency=2 --test-reporter=spec study/stage-choice.test.cjs harness/task-system/tests/test_queue_routing.js harness/task-system/tests/test_queue_claims.js -> exit 0`
- verdict: adopted (adopt if: All eligible stages have exactly one matching simulated identity. Every conflict and unauthorized replacement blocks visibly. Restart preserves every assignment and reservation. Zero implicit fallback.); result docs/tasks/checks/14.json sha256 9ee6281bc438; row in docs/tasks/results.jsonl. Commit docs/tasks/checks/14.json with the work: an item that needs this result starts once it is committed
- cost: 1 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: study/stage-choice.test.cjs::fixed-model comparisons and stage overrides survive handover with one reservation, study/stage-choice.test.cjs::conflicts, no tool and insufficient reservation remain pending decisions
- new duplicate blocks: 0
- complexity share (functions over 10): 0 (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 183 words
- repo structure, begin → now: code files 425 → 427; lines 57,101 → 57,161; median length 89; 90th percentile length 275; over 400 lines 25; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,775; internal imports 540 → 542; import cycles 3; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/tests/queue-fixture.js (by 28 files)

## Left over

Trusted serial simulations only. No host was launched or replaced.
