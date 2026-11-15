---
id: "29"
title: Review Release 1 and fix gaps found in checks
status: done
session: 01a1e180-99c4-7363-93b1-bb6acfdf8b78
files:
  - PLAN.md
  - FINDINGS.md
  - README.md
  - harness/checks/run.cjs
  - harness/task-system/away.js
  - harness/task-system/live.js
  - harness/task-system/tests/test_copy_ok.js
  - harness/task-system/tests/test_away.js
  - tools/token-report.cjs
  - tools/weekly-check.cjs
  - tools/weekly-check-selftest.cjs
  - tools/token-report-selftest.cjs
  - tools/replay-release.cjs
  - tools/replay-release-selftest.cjs
  - docs/release-1-review.md
  - tools/deploy-harness.cjs
created: 2026-11-15
---
# Review Release 1 and fix gaps found in checks

## Goal

Verify Release 1 against its plan and deployed source, fix reproduced faults, and record remaining live checks accurately

## Plan

1. Run baseline tests and inspect release paths. 2. Add failing regressions for copy exceptions, away checker state and token window counts; fix only reproduced defects. 3. Run free replays and review S7; correct plan status and budget rules. Golden outputs should stay unchanged. 4. Review diff, run suite and tool checks, commit, deploy and finish.

## Files

- FINDINGS.md (+2 -0, 773 lines)
- PLAN.md (+36 -12, 455 lines)
- README.md (+2 -2, 172 lines)
- docs/release-1-review.md (+52 -0, 52 lines)
- harness/checks/run.cjs (+2 -2, 106 lines)
- harness/task-system/away.js (+11 -4, 220 lines)
- harness/task-system/live.js (+3 -1, 35 lines)
- harness/task-system/tests/test_away.js (+64 -1, 194 lines)
- harness/task-system/tests/test_copy_ok.js (+10 -8, 90 lines)
- tools/deploy-harness.cjs (+1 -1, 84 lines)
- tools/replay-release-selftest.cjs (+63 -0, 63 lines)
- tools/replay-release.cjs (+82 -0, 82 lines)
- tools/token-report-selftest.cjs (+38 -0, 38 lines)
- tools/token-report.cjs (+8 -1, 110 lines)
- tools/weekly-check-selftest.cjs (+10 -0, 84 lines)
- tools/weekly-check.cjs (+9 -7, 176 lines)

## Checked

- `node --test --test-concurrency=4 [harness tests] -> 258 pass, 0 fail, 2 install-version tests skipped in subfolder; node --test [release-tool self-tests] -> 14 pass; node tools/validate.cjs -> 21 pass; replay-release.cjs on WACV -> 141 repeated pairs removed, 24 unknown, 51855 undeclared entries projected to 0; independent code and diff reviews -> approved; git diff --check -> clean`
- cost: 23 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- new duplicate blocks: 0
- complexity share (functions over 10): 0.49 (was 0.44)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 1961 words

## Left over

Native probes P1-P7 remain unbuilt and unrun; P7 needs approval for a 9M cap (estimate 8.9M total). Away-notice setup, real delivery, native Codex spawn and VS Code waiting checks remain. No remote push. Measure the week on 22 November at 22:40 UTC. Commit and deploy follow this record in this session.
