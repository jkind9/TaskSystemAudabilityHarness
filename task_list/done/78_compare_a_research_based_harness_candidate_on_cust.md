---
id: "78"
title: Compare a research-based harness candidate on custom coding and queues
status: done
session: 01a22794-d70b-7aa1-aa1e-cde56bd0b831
files:
  - follow-up/study-009/**
  - follow-up/study-008/REPORT.md
  - follow-up/study-008/SLOPCODE.md
  - follow-up/study-008/TOKENS.md
  - follow-up/study-008/FINDINGS.md
  - follow-up/study-008/README.md
  - follow-up/study-008/results.json
  - follow-up/study-008/scb-results.json
  - follow-up/study-008/token-results.json
  - follow-up/study-008/evidence-index.json
  - follow-up/study-008/mutations.json
  - follow-up/study-008/metrics.cjs
  - follow-up/study-008/score.cjs
  - follow-up/study-008/token-attribution.cjs
  - follow-up/study-008/study.test.cjs
  - experiments/study8-reader-evidence/verify.cjs
  - experiments/study8-reader-evidence/verify.test.cjs
  - experiments/study8-tool-errors/README.md
  - harness/core/AGENTS.md
  - harness/core/policy.json
  - harness/scripts/hooks/result-capture.js
  - harness/task-system/board-context.js
  - harness/task-system/lean.js
  - harness/task-system/queue.js
  - harness/task-system/result-capture.js
  - harness/task-system/result-shapes.js
  - harness/task-system/tests/test_board_context.js
  - harness/task-system/tests/test_lean_flow.js
  - harness/task-system/tests/test_queue_gate_recovery.js
  - harness/task-system/tests/test_result_capture.js
  - harness/tools/validate.cjs
  - follow-up/study-008/evidence.py
  - follow-up/study-008/test_evidence.py
  - README.md
  - follow-up/claude-newest-steer/variants.cjs
  - follow-up/claude-newest-steer/hook.cjs
  - follow-up/claude-newest-steer/replay.cjs
  - follow-up/claude-newest-steer/probe.cjs
  - follow-up/turn-economics/batch-replay.cjs
  - follow-up/claude-result-citation/hook.cjs
  - follow-up/study-008/test_scbench.py
created: 2026-11-29
---
# Compare a research-based harness candidate on custom coding and queues

## Goal

Measure what Superpowers does differently, finish the live evidence, then compare four isolated setups on the same custom work before any candidate SlopCodeBench test

## Plan

1. Trace Superpowers and pin a small candidate. 2. Prove all four profiles and run matched custom coding and queue cases under the existing limits. 3. Run a public checkpoint only after custom results, then verify and publish local results by workload.

## Files

- README.md (+2 -0, 553 lines)
- follow-up/study-008/FINDINGS.md (+58 -7, 168 lines)
- follow-up/study-008/README.md (+8 -0, 77 lines)
- follow-up/study-008/REPORT.md (+10 -6, 221 lines)
- follow-up/study-008/SLOPCODE.md (+55 -48, 154 lines)
- follow-up/study-008/TOKENS.md (+33 -31, 137 lines)
- follow-up/study-008/evidence-index.json (+41 -4, 44 lines)
- follow-up/study-008/evidence.py (+184 -11, 271 lines)
- follow-up/study-008/metrics.cjs (+1 -1, 346 lines)
- follow-up/study-008/results.json (+6502 -5132, 14000 lines)
- follow-up/study-008/scb-results.json (+15028 -9864, 15052 lines)
- follow-up/study-008/score.cjs (+15 -11, 476 lines)
- follow-up/study-008/study.test.cjs (+12 -2, 383 lines)
- follow-up/study-008/test_scbench.py (+135 -1, 206 lines)
- follow-up/study-008/token-attribution.cjs (+6 -3, 221 lines)
- follow-up/study-008/token-results.json (+14193 -9655, 14444 lines)
- follow-up/study-009/README.md (+50 -0, 50 lines)
- follow-up/study-009/RESULTS.md (+115 -0, 115 lines)
- follow-up/study-009/comparison.test.cjs (+114 -0, 114 lines)
- follow-up/study-009/continuation-account.cjs (+54 -0, 54 lines)
- follow-up/study-009/continuation-allowance.json (+8 -0, 8 lines)
- follow-up/study-009/public-replay.json (+44 -0, 44 lines)
- follow-up/study-009/public-replay.py (+135 -0, 135 lines)
- follow-up/study-009/replay-results.json (+191 -0, 191 lines)
- follow-up/study-009/replay.cjs (+91 -0, 91 lines)
- follow-up/study-009/report.cjs (+233 -0, 233 lines)
- follow-up/study-009/results.json (+1675 -0, 1675 lines)
- follow-up/study-009/superpowers-comparison.md (+46 -0, 46 lines)
- follow-up/study-009/test-strength.cjs (+56 -0, 56 lines)
- follow-up/study-009/test-strength.json (+1417 -0, 1417 lines)
- follow-up/study-009/test_public_replay.py (+98 -0, 98 lines)

## Checked

- `node --test follow-up/study-008/study.test.cjs follow-up/study-009/comparison.test.cjs follow-up/study-009/four-test.cjs experiments/study8-reader-evidence/verify.test.cjs experiments/study8-tool-errors/audit.test.cjs -> 51 passed. Six follow-up replay suites passed 29 tests and the Python graders passed 11. Candidate validation passed 21 structural checks and 367 harness tests with two history-tag skips. All 99 case meters reconciled to 157,550,914 tokens. The second Linux grades reproduced 4,764 plus 132 named outcomes. The archive check verified 4,616 files.`
- cost: 116 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: follow-up/study-008/study.test.cjs::exhaustive regrading includes only official cases with the saved source digest, follow-up/study-008/test_scbench.py::test_fourway_archive_keeps_receipts_public_evidence_traces_and_filtered_sources, follow-up/study-008/test_scbench.py::test_archive_retains_original_queue_roles_and_handles_an_interrupted_receipt, follow-up/study-008/test_scbench.py::test_evidence_archive_verifies_member_hashes_and_excludes_homes, follow-up/study-009/comparison.test.cjs::a finished four-way phase debits its actual guard charge once, and active or invalid receipts block launch, follow-up/study-009/comparison.test.cjs::the spending preload leaves the original entry point available for Node to run, follow-up/study-009/comparison.test.cjs::replay checks independent values and the digest separately from ledger discovery, follow-up/study-009/comparison.test.cjs::report keeps failed checks in each denominator and marks missing groups as unobserved, and 7 more
- new duplicate blocks: 0
- complexity share (functions over 10): 0.66 (was 0.54); approximate (python could not start)
- dead code on added lines: not checked (vulture not installed; knip not installed)
- prose patterns: 5 in 4467 words: same-opening "the", same-opening "the", same-opening "the", same-opening "the", same-opening "the"
- repo structure, last commit → now: code files 422 → 429; lines 57,297 → 58,402; median length 90 → 92; 90th percentile length 275; over 400 lines 25; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,727; internal imports 480 → 499; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

The shared spending limit excluded the live blind bug review and paused-board handover. Each fresh comparison has one run per setup. The candidate is on the benchmark branch for further development.
