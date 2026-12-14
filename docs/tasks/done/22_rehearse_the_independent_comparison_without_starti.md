---
id: "22"
title: Rehearse the independent comparison without starting clients
status: done
session: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
item: p23-audit
files:
  - study/benchmark.test.cjs
  - study/meter.test.cjs
  - study/grade.test.cjs
  - study/meter.cjs
  - study/grade.cjs
  - study/key.json
  - study/schedule.json
  - study/contracts.md
  - Reports/offline.md
created: 2026-12-14
---
# Rehearse the independent comparison without starting clients

## In plain English

A biased comparison can make either version look better. Ask an independent checker to score identical examples under swapped labels. Keep the final tasks secret until the comparison is approved.

Eight pairs remain unstarted. The clean grader matched both label orders and rejected a broken export and an interrupted delivery. Grader drift and a missing meter were detected. Offline rehearsal only. Unseen tasks, independent evaluation, deployment check, models, actual cost and live permission remain outstanding.

## Goal

Validate a blinded schedule, scoring and cost calculation on substitutes. Keep unseen families sealed.

Adopt if: All decoys match the sealed key. Eight unique pairs remain unstarted. Zero label effect, family leakage, lost attempt or unflagged drift. No real launch. A separate evaluator and spend limit are required for live work.

## Plan

1. Separate controller, implementation and grader. Freeze contracts, product hashes, permissions, builds, effort, score rules and timing. Reserve at least one third of families with new interfaces, data and failure positions. No worker sees the key.
2. Run `node --test study/benchmark.test.cjs study/meter.test.cjs study/grade.test.cjs` on decoys only. Compare dev to itself, exchange labels, check both modes, corrupt the grader, remove a meter, simulate a timeout and test an interrupted delivery.
3. Reproduce a positive and a negative result from clean files. Verify eight matched pairs with counterbalanced order and no hidden overlap. Save the unstarted schedule, separate prices or unknowns, cutoffs and outstanding approvals.

Estimate: 40 min offline.

## Files

- Reports/offline.md (+49 -0, 49 lines)
- study/benchmark.test.cjs (+98 -0, 98 lines)
- study/schedule.json (+38 -0, 38 lines)

## Checked

- `node --test --test-concurrency=2 --test-reporter=spec study/benchmark.test.cjs study/meter.test.cjs study/grade.test.cjs -> exit 0`
- verdict: adopted (adopt if: All decoys match the sealed key. Eight unique pairs remain unstarted. Zero label effect, family leakage, lost attempt or unflagged drift. No real launch. A separate evaluator and spend limit are required for live work.); result docs/tasks/checks/22.json sha256 6c9d63eed49d; row in docs/tasks/results.jsonl. Commit docs/tasks/checks/22.json with the work: an item that needs this result starts once it is committed
- cost: 3 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: study/benchmark.test.cjs::the schedule has eight unstarted pairs with reversed order in every client and mode, study/benchmark.test.cjs::score identical copies and reject bad deliveries in a clean, separate reader, study/benchmark.test.cjs::keep timeouts and interruptions in cost and withhold unknown usage
- new duplicate blocks: 0
- complexity share (functions over 10): 0 (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 2 in 899 words: same-opening "the", bold-labels "5 items"
- repo structure, begin → now: code files 439 → 440; lines 57,671 → 57,769; median length 88; 90th percentile length 271 → 269; over 400 lines 25; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,775 → 3,785; internal imports 555 → 557; import cycles 3; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/tests/queue-fixture.js (by 28 files)
- repo repetition counts matching lines across the checkout. The duplicate check needs 6 meaningful added lines in one run.

## Left over

Offline rehearsal only. Unseen tasks, independent evaluation, deployment check, models, actual cost and live permission remain outstanding.
