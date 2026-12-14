---
id: "13"
title: Honor an explicit model choice on an ordinary task
status: done
session: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
item: p14-task
files:
  - study/choice.cjs
  - study/task-choice.test.cjs
  - harness/task-system/queue-routing.js
  - harness/task-system/tests/test_queue_routing.js
created: 2026-12-14
---
# Honor an explicit model choice on an ordinary task

## In plain English

The owner may choose who handles a task. Compare that choice with a separate record of who actually ran it. Stop visibly when the choice is unavailable.

The simulation preserved the default and the explicit pin through restart. Eight invalid choices held with a reason. Missing or mismatched receipts failed. No real identity or host launch was tested. This control stays offline.

## Goal

Simulate a fixed task assignment with an approved default and no automatic fallback.

Adopt if: Every simulated valid assignment matches exactly. Every unsupported choice holds with a reason. Missing or mismatched receipts invalidate comparison. No silent switch or added step for ordinary default work.

## Plan

1. Compare unchanged default behavior with one explicit assignment. Freeze role, allowed data, tools, context, version, effort, deadline, review budget and restrictions. Simulate supported and unavailable choices.
2. Run `node --test study/task-choice.test.cjs harness/task-system/tests/test_queue_routing.js`. Try an alias, a mismatched or missing receipt, a restart and an unapproved replacement. Keep the default case unchanged.
3. Save requested and simulated actual identity, reason for exclusion, attempt, reservation and outcome. Do not launch a client. Real identity requires an independent provider receipt.

Estimate: 35 min offline.

## Files

- study/choice.cjs (+26 -0, 26 lines)
- study/task-choice.test.cjs (+36 -0, 36 lines)

## Checked

- `node --test --test-concurrency=2 --test-reporter=spec study/task-choice.test.cjs harness/task-system/tests/test_queue_routing.js -> exit 0`
- verdict: adopted (adopt if: Every simulated valid assignment matches exactly. Every unsupported choice holds with a reason. Missing or mismatched receipts invalidate comparison. No silent switch or added step for ordinary default work.); result docs/tasks/checks/13.json sha256 dc40e9a40753; row in docs/tasks/results.jsonl. Commit docs/tasks/checks/13.json with the work: an item that needs this result starts once it is committed
- cost: 1 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: study/task-choice.test.cjs::keep the approved default and persist an explicit choice across restart, study/task-choice.test.cjs::exclude unsupported choices with reasons and never fall back from a pin
- new duplicate blocks: 0
- complexity share (functions over 10): 0.67 (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 197 words
- repo structure, begin → now: code files 423 → 425; lines 57,039 → 57,101; median length 89; 90th percentile length 275; over 400 lines 25; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,775; internal imports 538 → 540; import cycles 3; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/tests/queue-fixture.js (by 28 files)

## Left over

No real identity or host launch was tested. This control stays offline.
