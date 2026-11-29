---
id: "72"
title: Compare stock Claude, the deployed harness and Superpowers across coding and queue work
status: done
session: 01a22794-d70b-7aa1-aa1e-cde56bd0b831
files:
  - follow-up/study-008/protocol.json
  - follow-up/study-008/prepare.cjs
  - follow-up/study-008/day.cjs
  - follow-up/study-008/cases.cjs
  - follow-up/study-008/metrics.cjs
  - follow-up/study-008/study.test.cjs
  - follow-up/study-008/README.md
  - follow-up/study-008/results.json
  - follow-up/study-008/REPORT.md
  - follow-up/study-008/queued.cjs
  - follow-up/study-008/queued.json
  - follow-up/study-008/slop.json
  - follow-up/study-008/slop.cjs
  - follow-up/study-008/scbench_grade.py
  - follow-up/study-008/telemetry.cjs
  - follow-up/study-008/test_scbench.py
  - follow-up/study-008/SLOPCODE.md
  - follow-up/study-008/scbench-environment.yaml
  - follow-up/study-008/scbench-tools.cjs
  - follow-up/study-008/score.cjs
  - follow-up/study-008/scb-results.json
  - follow-up/study-008/context-replay.cjs
  - follow-up/study-008/context-results.json
  - follow-up/study-008/FINDINGS.md
  - follow-up/study-008/continuation.cjs
  - follow-up/study-008/mutations.cjs
  - follow-up/study-008/mutations.json
  - follow-up/study-008/bughunt.cjs
  - follow-up/study-008/review.json
  - follow-up/study-008/audit.cjs
  - follow-up/study-008/renewal.cjs
  - follow-up/study-008/regression_replay.py
  - follow-up/study-008/evidence.py
  - follow-up/study-008/evidence-index.json
  - follow-up/study-008/test-evidence.cjs
  - follow-up/study-008/queued-reader-audit.json
  - follow-up/study-008/token-attribution.cjs
  - follow-up/study-008/token-results.json
  - follow-up/study-008/TOKENS.md
  - follow-up/study-008/RESEARCH.md
  - experiments/study8-test-granularity/**
  - experiments/study8-reader-evidence/**
  - experiments/study8-migration-maintenance/**
  - experiments/study8-tool-errors/**
  - experiments/study8-writing-claims/**
  - follow-up/study-008/pilot_anchor.py
  - follow-up/study-008/pilot-dag.json
  - experiments/study8-dag-exit-code/**
created: 2026-11-29
---
# Compare stock Claude, the deployed harness and Superpowers across coding and queue work

## Goal

Measure language, code quality, auditability and all-role token use on matched coding and queue jobs during a six-hour Claude comparison.

## Plan

1. Pin the deployed checkout, comparator, contained runner, fixtures, order and limits. 2. Rehearse the graders and isolated profiles, then run the matched schedule. 3. Check all attempts, report the two workloads and save rerunnable evidence.

## Files

- experiments/study8-dag-exit-code/README.md (+13 -0, 13 lines)
- experiments/study8-dag-exit-code/replay.py (+63 -0, 63 lines)
- experiments/study8-dag-exit-code/results.json (+74 -0, 74 lines)
- experiments/study8-dag-exit-code/test_replay.py (+18 -0, 18 lines)
- experiments/study8-migration-maintenance/README.md (+33 -0, 33 lines)
- experiments/study8-migration-maintenance/measure.cjs (+67 -0, 67 lines)
- experiments/study8-reader-evidence/README.md (+45 -0, 45 lines)
- experiments/study8-reader-evidence/verify.cjs (+67 -0, 67 lines)
- experiments/study8-reader-evidence/verify.test.cjs (+60 -0, 60 lines)
- experiments/study8-test-granularity/README.md (+32 -0, 32 lines)
- experiments/study8-test-granularity/results.json (+1129 -0, 1129 lines)
- experiments/study8-test-granularity/score.cjs (+137 -0, 137 lines)
- experiments/study8-tool-errors/README.md (+63 -0, 63 lines)
- experiments/study8-tool-errors/audit.cjs (+106 -0, 106 lines)
- experiments/study8-tool-errors/audit.test.cjs (+28 -0, 28 lines)
- experiments/study8-writing-claims/README.md (+29 -0, 29 lines)
- experiments/study8-writing-claims/analyze.cjs (+189 -0, 189 lines)
- follow-up/study-008/FINDINGS.md (+117 -0, 117 lines)
- follow-up/study-008/README.md (+69 -0, 69 lines)
- follow-up/study-008/REPORT.md (+217 -0, 217 lines)
- follow-up/study-008/RESEARCH.md (+34 -0, 34 lines)
- follow-up/study-008/SLOPCODE.md (+147 -0, 147 lines)
- follow-up/study-008/TOKENS.md (+135 -0, 135 lines)
- follow-up/study-008/audit.cjs (+85 -0, 85 lines)
- follow-up/study-008/bughunt.cjs (+78 -0, 78 lines)
- follow-up/study-008/cases.cjs (+107 -0, 107 lines)
- follow-up/study-008/context-replay.cjs (+65 -0, 65 lines)
- follow-up/study-008/context-results.json (+706 -0, 706 lines)
- follow-up/study-008/continuation.cjs (+125 -0, 125 lines)
- follow-up/study-008/day.cjs (+169 -0, 169 lines)
- follow-up/study-008/evidence-index.json (+7 -0, 7 lines)
- follow-up/study-008/evidence.py (+98 -0, 98 lines)
- follow-up/study-008/metrics.cjs (+346 -0, 346 lines)
- follow-up/study-008/mutations.cjs (+114 -0, 114 lines)
- follow-up/study-008/mutations.json (+1273 -0, 1273 lines)
- follow-up/study-008/pilot-dag.json (+277 -0, 277 lines)
- follow-up/study-008/pilot_anchor.py (+62 -0, 62 lines)
- follow-up/study-008/prepare.cjs (+112 -0, 112 lines)
- follow-up/study-008/protocol.json (+20 -0, 20 lines)
- follow-up/study-008/queued-reader-audit.json (+20 -0, 20 lines)
- follow-up/study-008/queued.cjs (+211 -0, 211 lines)
- follow-up/study-008/queued.json (+14 -0, 14 lines)
- follow-up/study-008/regression_replay.py (+34 -0, 34 lines)
- follow-up/study-008/renewal.cjs (+34 -0, 34 lines)
- follow-up/study-008/results.json (+12630 -0, 12630 lines)
- follow-up/study-008/review.json (+9 -0, 9 lines)
- follow-up/study-008/scb-results.json (+9888 -0, 9888 lines)
- follow-up/study-008/scbench-environment.yaml (+23 -0, 23 lines)
- follow-up/study-008/scbench-tools.cjs (+52 -0, 52 lines)
- follow-up/study-008/scbench_grade.py (+205 -0, 205 lines)
- follow-up/study-008/score.cjs (+472 -0, 472 lines)
- follow-up/study-008/slop.cjs (+245 -0, 245 lines)
- follow-up/study-008/slop.json (+21 -0, 21 lines)
- follow-up/study-008/study.test.cjs (+373 -0, 373 lines)
- follow-up/study-008/telemetry.cjs (+117 -0, 117 lines)
- follow-up/study-008/test-evidence.cjs (+67 -0, 67 lines)
- follow-up/study-008/test_scbench.py (+72 -0, 72 lines)
- follow-up/study-008/token-attribution.cjs (+218 -0, 218 lines)
- follow-up/study-008/token-results.json (+9906 -0, 9906 lines)

## Checked

- `node --test follow-up/study-008/study.test.cjs follow-up/study-007/fixtures.test.cjs harness/task-system/tests/test_board_context.js -> 49 passed. The offline Python checks passed 6 tests. All 42 official input meters reconciled and 15 of 15 saved solutions reproduced their named grades. The archive contains 1,781 verified entries.`
- cost: 206 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: experiments/study8-dag-exit-code/test_replay.py::test_source_shape_and_replay_drift, follow-up/study-008/study.test.cjs::owner queue checks stay linked to the first scenario and its total model meter, follow-up/study-008/study.test.cjs::each missed whole checkpoint has a size and a current or earlier cause, including skipped checks, follow-up/study-008/study.test.cjs::the workload split excludes a partial coding queue from all arms and keeps handovers in queue work, follow-up/study-008/study.test.cjs::local role tables count the worker and fresh reader once, follow-up/study-008/study.test.cjs::combined tool events count one response and use the largest observed input count, follow-up/study-008/study.test.cjs::extra positions use signed pairwise differences and an unreconciled arm excludes the whole checkpoint, follow-up/study-008/study.test.cjs::cache per response uses the same complete cases for the numerator and denominator, and 31 more
- new duplicate blocks: 0
- complexity share (functions over 10): 0.6 (was n/a (no functions)); approximate (python could not start)
- dead code on added lines: not checked (vulture not installed; knip not installed)
- prose patterns: 11 in 6922 words: same-opening "the", same-opening "the", same-opening "the", same-opening "the", same-opening "the"
- repo structure, last commit → now: code files 341 → 752; lines 48,422 → 144,874; median length 92 → 117; 90th percentile length 289 → 509; over 400 lines 24 → 110; over 800 lines 4 → 13; deepest folder level 6 → 13; lines in repeated 6-line blocks 3,703 → 58,294; internal imports 359 → 642; import cycles 2; largest experiments/contract-tests/pinned/etl_pipeline/tests/test_checkpoint_3.py (2,166 lines); fullest folder harness/scripts/hooks (53 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)
- repo repetition counts matching lines across the checkout. The duplicate check needs 6 meaningful added lines in one run.

## Left over

The six-hour controller has 21 remaining official attempts and the blind and local continuation. The next task will complete the campaign accounting and test the owner-requested candidate on custom fixtures first.
