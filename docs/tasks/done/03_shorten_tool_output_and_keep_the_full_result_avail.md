---
id: "03"
title: Shorten tool output and keep the full result available
status: done
session: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
item: p04-logs
files:
  - harness/task-system/check-output.js
  - harness/task-system/verified-check.js
  - study/logs.test.cjs
  - study/contracts.md
  - harness/task-system/tests/test_result_capture.js
  - harness/task-system/tests/test_verified_check.js
  - study/qualify.cjs
  - Reports/p04.md
  - harness/task-system/tests/queue-fixture.js
  - harness/task-system/lean-board.js
  - kept-data/qualified-120/p04-logs.json
  - kept-data/qualified-120/p04-logs-lf.json
  - kept-data/MANIFEST.md
  - kept-data/qualified-120/A1.json
created: 2026-12-14
---
# Shorten tool output and keep the full result available

## In plain English

The decisive failure may be near the end of a long log. Put it in the short reply and let the reader check the full record. Change the record and make sure the reader gets a warning.

Four structured records fell from 55,434 to 1,225 bytes, or 28,324 with both failures opened. Fresh Windows reads initially failed. The corrected view passed. Opening every full record costs 56,659 bytes. Unstructured logs pass through. Tokens and cost remain unknown.

## Goal

Compare full and short logs with identical full instructions. This is the first product experiment.

Adopt if: All required facts and failures match full logs. Every valid reference opens and every stale or unavailable one is flagged. Total bytes including retrieval fall without lost evidence. This only qualifies a variant for further testing.

## Plan

1. Replay success, omission, early error, late failure, changed digest and unavailable evidence. Keep the command, revision, exit, counts, omissions and local reference. For failures include the first meaningful location and expected and actual values.
2. Run `node --test study/logs.test.cjs harness/task-system/tests/test_result_capture.js` on fixed dev, the isolated change and a deliberately truncated preview. Have a clean reader reopen the evidence by hash.
3. Measure total returned bytes including lookups for each of the four work cases, time and recovery steps. Record missing tokens as unknown. Repeat the original controls and stop at the approved scope.

Estimate: 45 min offline.

## Files

- Reports/p04.md (+34 -0, 34 lines)
- harness/task-system/check-output.js (+36 -0, 36 lines)
- kept-data/MANIFEST.md (+2 -0, 28 lines)
- kept-data/qualified-120/p04-logs-lf.json (+30 -0, 30 lines)
- kept-data/qualified-120/p04-logs.json (+30 -0, 30 lines)
- study/logs.test.cjs (+107 -0, 107 lines)

## Checked

- `node --test --test-concurrency=2 --test-reporter=spec study/logs.test.cjs harness/task-system/tests/test_result_capture.js harness/task-system/tests/test_verified_check.js -> exit 0`
- verdict: adopted (adopt if: All required facts and failures match full logs. Every valid reference opens and every stale or unavailable one is flagged. Total bytes including retrieval fall without lost evidence. This only qualifies a variant for further testing.); result docs/tasks/checks/03.json sha256 74324f983d94; row in docs/tasks/results.jsonl. Commit docs/tasks/checks/03.json with the work: an item that needs this result starts once it is committed
- cost: 5 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: study/logs.test.cjs::both trial suites preserve the baseline checks and generated settings, study/logs.test.cjs::the real ordinary proof can be read once committed and does not certify a later edit, study/logs.test.cjs::same four jobs, first discrepancy and full proof after a fresh read, study/logs.test.cjs::changed, absent and unrecognized evidence never looks like a passing summary
- new duplicate blocks: 0
- complexity share (functions over 10): 0.91 (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 3 in 724 words: same-opening "the", same-opening "the", same-opening "the"
- repo structure, begin → now: code files 409 → 411; lines 56,490 → 56,633; median length 90; 90th percentile length 282 → 279; over 400 lines 25; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,757; internal imports 525 → 527; import cycles 3; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/lean-board.js (by 25 files)

## Left over

Opening every full record costs 56,659 bytes. Unstructured logs pass through. Tokens and cost remain unknown.
