---
id: "27"
title: Route tasks and stages to an explicit model
status: done
session: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
item: i04-model
files:
  - harness/task-system/lean.js
  - harness/task-system/queue-routing.js
  - harness/task-system/queue.js
  - harness/task-system/model-route.js
  - harness/task-system/tests/test_candidate_model.js
  - harness/core/AGENTS.md
  - harness/skills/experiment-queue/SKILL.md
  - harness/task-system/tests/test_queue_routing.js
  - harness/task-system/tests/test_queue_claims.js
  - harness/task-system/tests/test_instruction_load.js
  - harness/task-system/task-context.js
  - harness/task-system/tests/queue-fixture.js
created: 2026-12-14
---
# Route tasks and stages to an explicit model

## In plain English

A worker can claim a model it is not using. Keep the requested identity with the task. Check the available worker identity before claim and handover.

The four new controls failed on the earlier path and now pass. Task and stage requests persist. Conflicting labels block work. An offline preview filtered out an underqualified cheaper option and respected a pinned stage. Recommendations use supplied observations. A worker label cannot prove provider execution. No live routing, reservation or model launch.

## Goal

Implement task and stage choice, including an offline recommendation from supplied capability, cost and allowance evidence.

Adopt if: Explicit pins persist. Conflicts stop with a reason, a recommendation cannot claim work and the default stays unchanged.

## Plan

1. Compare manual pins, defaults, conflicting identities, restart, takeover, stale data and cost constraints. Never launch a model or enable live switching.
2. Run `node --test harness/task-system/tests/test_candidate_model.js harness/task-system/tests/test_queue_routing.js` and related checks. Compare against the unchanged baseline.
3. Save the evidence and commit locally.

## Files

- harness/core/AGENTS.md (+2 -0, 77 lines)
- harness/skills/experiment-queue/SKILL.md (+3 -1, 74 lines)
- harness/task-system/lean.js (+18 -4, 438 lines)
- harness/task-system/model-route.js (+58 -0, 58 lines)
- harness/task-system/queue-routing.js (+11 -2, 47 lines)
- harness/task-system/queue.js (+6 -3, 795 lines)
- harness/task-system/tests/test_candidate_model.js (+108 -0, 108 lines)

## Checked

- `node --test --test-concurrency=3 --test-reporter=spec harness/task-system/tests/test_candidate_model.js harness/task-system/tests/test_queue_routing.js harness/task-system/tests/test_queue_claims.js harness/task-system/tests/test_instruction_load.js -> exit 0`
- verdict: adopted (adopt if: Explicit pins persist. Conflicts stop with a reason, a recommendation cannot claim work and the default stays unchanged.); result docs/tasks/checks/27.json sha256 bf1182dfff08; row in docs/tasks/results.jsonl. Commit docs/tasks/checks/27.json with the work: an item that needs this result starts once it is committed
- cost: 3 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_candidate_model.js::an ordinary model request stays with the task across restarts and adoption, harness/task-system/tests/test_candidate_model.js::a queue label cannot override a different worker identity at claim or finish, harness/task-system/tests/test_candidate_model.js::offline recommendations respect a stage pin and never start an item or spend an allowance, harness/task-system/tests/test_candidate_model.js::the lowest comparable cost wins only after every eligibility check
- new duplicate blocks: 0
- complexity share (functions over 10): 0.58 (was 0.55)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 309 words
- repo structure, begin → now: code files 444 → 446; lines 58,103 → 58,295; median length 88; 90th percentile length 269; over 400 lines 25; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,791 → 3,797; internal imports 568 → 575; import cycles 3; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/tests/queue-fixture.js (by 32 files)
- repo repetition counts matching lines across the checkout. The duplicate check needs 6 meaningful added lines in one run.

## Left over

Recommendations use supplied observations. A worker label cannot prove provider execution. No live routing, reservation or model launch.
