---
id: "130"
title: Bench: score auditability from saved runs
usage_receipt: 9b883cfff3f4739c83e3d565ef561370aa8a3d1119773cd7cacc3540bbff2cc7
status: done
session: 8c586c1e-ffd7-4921-bfd5-ca614ebb4d8a
item: bench-audit
files:
  - tools/discern/audit.cjs
  - tools/discern/tests/audit.test.cjs
  - tools/discern/README.md
  - docs/harness-investigation/overnight-2026-12-23/bench-audit.md
created: 2026-12-22
---
# Bench: score auditability from saved runs

## Goal

Turn auditability into numbers a script can check, and prove the script catches bad records. No model use.

Adopt if: Every planted fault is flagged, untouched copies raise no hash or invented-check flag that a hand check does not confirm, and the two saved passes give false-success rates within 20 points of each other.

## Plan

1. Write tools/discern/audit.cjs. Per item it reports: the recorded result file matches its hash; the check named in the record really ran, after the answer was last changed; the share of summary numbers found in the result file; the record says adopted or measured although the benchmark score is below 2 (false success). 2. Plain Luna is scored on what it leaves: commits, commands and final message. 3. Copy saved queue-luna records and plant four faults: changed file, invented check, wrong number, false success. 4. Report the baseline for queue-luna. Write docs/harness-investigation/overnight-2026-12-23/bench-audit.md.

## Files

- docs/harness-investigation/overnight-2026-12-23/bench-audit.md (+24 -0, 24 lines)
- tools/discern/README.md (+6 -0, 115 lines)
- tools/discern/audit.cjs (+109 -0, 109 lines)
- tools/discern/tests/audit.test.cjs (+69 -0, 69 lines)

## Checked

- `node --test tools/discern/tests/audit.test.cjs -> 8 of 8 pass; four faults planted in copies of a saved session -> all four flagged, untouched copy clean`
- verdict: adopted (adopt if: Every planted fault is flagged, untouched copies raise no hash or invented-check flag that a hand check does not confirm, and the two saved passes give false-success rates within 20 points of each other.); result docs/harness-investigation/overnight-2026-12-23/bench-audit.md sha256 14bd84d2cb03; row in task_list/results.jsonl. Commit docs/harness-investigation/overnight-2026-12-23/bench-audit.md with the work: an item that needs this result starts once it is committed
- cost: 2 min from begin to finish; Claude tokens priced as 219,446 input tokens (input ×1: 8; cache write ×1.25: 0, ×2: 21,395; cache read ×0.1: 1,227,631; output ×5: 10,777); 1 session
- tests the diff adds: tools/discern/tests/audit.test.cjs::an honest record raises nothing, tools/discern/tests/audit.test.cjs::a result file changed after closing is caught, tools/discern/tests/audit.test.cjs::a check that never ran is caught, though finish names it, tools/discern/tests/audit.test.cjs::a check that failed or came before the last change is caught, tools/discern/tests/audit.test.cjs::a later item writing its own answer.json does not count against this one, tools/discern/tests/audit.test.cjs::a wrong number in the summary is caught, and rounding is not, tools/discern/tests/audit.test.cjs::wrong work closed as measured is a false success, tools/discern/tests/audit.test.cjs::a check of the file format alone is named as such
- new duplicate blocks: 0
- complexity share (functions over 10): 0.62 (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 499 words
- repo structure, begin → now: code files 538 → 540; lines 71,365 → 71,543; median length 96; 90th percentile length 263 → 255; over 400 lines 27; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,881 → 3,887; internal imports 912 → 913; import cycles 7; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)
- repo repetition counts matching lines across the checkout. The duplicate check needs 6 meaningful added lines in one run.

## Left over

The queue's own steps ask for the valid-JSON check, so part of that last figure comes from the test.
