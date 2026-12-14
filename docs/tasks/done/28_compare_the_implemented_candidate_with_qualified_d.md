---
id: "28"
title: Compare the implemented candidate with qualified dev
status: done
session: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
item: i05-compare
files:
  - study/implemented.test.cjs
  - Reports/implementation.md
  - Reports/implementation-control.txt
  - Reports/implementation-candidate.txt
  - Reports/implementation-study.txt
  - Reports/implementation-comparison.txt
  - study/qualify.cjs
  - harness/task-system/tests/test_candidate_*.js
  - harness/task-system/lean.js
  - harness/task-system/model-route.js
  - harness/task-system/check-output.js
  - harness/task-system/task-context.js
  - harness/task-system/plain-english.js
  - harness/task-system/queue-routing.js
  - harness/task-system/queue.js
  - harness/task-system/verified-check.js
  - harness/task-system/board-context.js
  - harness/core/AGENTS.md
  - harness/skills/experiment-queue/SKILL.md
  - harness/scripts/hooks/board-changes.js
  - harness/scripts/hooks/lean-session-note.js
  - harness/task-system/tests/test_lean_flow.js
  - harness/task-system/tests/test_candidate_english.js
created: 2026-12-14
---
# Compare the implemented candidate with qualified dev

## In plain English

A change can help in a small example and fail in ordinary work. Run both products on the same examples. Keep every failure and state what still needs a live comparison.

The candidate blocked the wrong export, kept the failure in the handover, restored the coding goal in both dispatchers and enforced a requested worker label. The first run misread a numerical error. After correction all 430 checks and 21 validations passed. Read Reports/implementation.md for the evidence. The prior schedule targets the earlier reader. Recheck the deployed base before a separate live decision. Model quality, execution, comprehension and token savings remain unmeasured.

## Goal

Freeze a product-only revision and compare real CLI and hook outputs. Keep previous results intact.

Adopt if: Every included change is observable through a normal interface. Report regressions and unmeasured effects. Keep both live decisions held.

## Plan

1. Run clean paired checks, the study controls, full suite, tagged checks and validation. Compare an unchanged case and a case that uses each new feature.
2. Run `node study/qualify.cjs <revision> <label>` and related checks. Compare against the unchanged baseline.
3. Save the evidence and commit locally.

## Files

- Reports/implementation-candidate.txt (+1390 -0, 1390 lines)
- Reports/implementation-comparison.txt (+218 -0, 218 lines)
- Reports/implementation-control.txt (+696 -0, 696 lines)
- Reports/implementation-study.txt (+870 -0, 870 lines)
- Reports/implementation.md (+56 -0, 56 lines)
- harness/task-system/plain-english.js (+1 -1, 63 lines)
- harness/task-system/tests/test_candidate_english.js (+6 -0, 58 lines)
- study/implemented.test.cjs (+129 -0, 129 lines)

## Checked

- `node --test --test-concurrency=3 --test-reporter=spec study/implemented.test.cjs -> exit 0`
- verdict: adopted (adopt if: Every included change is observable through a normal interface. Report regressions and unmeasured effects. Keep both live decisions held.); result docs/tasks/checks/28.json sha256 6fdb056008be; row in docs/tasks/results.jsonl. Commit docs/tasks/checks/28.json with the work: an item that needs this result starts once it is committed
- cost: 8 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_candidate_english.js::numerical error and zero failures are measurements, study/implemented.test.cjs::removing one implementation loses only its expected effect on the same cases, study/implemented.test.cjs::the product changes the real CLI and both local dispatchers on matched examples
- new duplicate blocks: 0
- complexity share (functions over 10): 0.57 (was 0.5)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 2 in 26504 words: same-opening "the", bold-labels "4 items"
- repo structure, begin → now: code files 446 → 447; lines 58,295 → 58,430; median length 88; 90th percentile length 269; over 400 lines 25; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,797 → 3,803; internal imports 575; import cycles 3; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/tests/queue-fixture.js (by 32 files)
- repo repetition counts matching lines across the checkout. The duplicate check needs 6 meaningful added lines in one run.

## Left over

Read Reports/implementation.md for the evidence. The prior schedule targets the earlier reader. Recheck the deployed base before a separate live decision. Model quality, execution, comprehension and token savings remain unmeasured.
