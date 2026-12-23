---
id: "150"
title: Bench: ask open questions, audit single tasks and count timed-out sessions
usage_receipt: 17bd7441df1e47725e5adecda30f75f7cd1a196a8ea6296fbb83b59c3341061f
status: done
session: c5624bcd-7707-444d-99ee-e1f6bb7476bf
item: next-bench
files:
  - tools/discern/audit.cjs
  - tools/discern/reader.cjs
  - tools/discern/reader-open.cjs
  - tools/discern/plan.cjs
  - tools/discern/run.cjs
  - tools/discern/README.md
  - tools/discern/tests/audit.test.cjs
  - tools/discern/tests/reader.test.cjs
  - tools/discern/tests/discern.test.cjs
created: 2026-12-23
---
# Bench: ask open questions, audit single tasks and count timed-out sessions

## Goal

The measures needed by the later items exist and are tested before any build changes. No model.

Adopt if: All tests in tools/discern/tests pass, and the audit of night-final finds the 10 of 85 results that changed after closing.

## Plan

1. tools/discern/reader.cjs: add an open mode that asks what the reader learned, what they would do next and what could make it wrong, without using our report headings. Mark the reply against the saved answer and the benchmark score, and count weak results the reader was told to rely on. Keep the mismatched-report control and the old mode. 2. tools/discern/audit.cjs: read single-task runs as well as queues. Count a check typed in with the same number as empty. 3. tools/discern/run.cjs: leave a timed-out session with no token count out of token totals and say so. 4. Add a test for each. Run: node --test tools/discern/tests/*.test.cjs. 5. Rerun the audit on private/discern/campaigns/night-final. Write docs/harness-investigation/next-version/next-bench.md.

## Files

- docs/harness-investigation/next-version/next-bench.md (+13 -0, 13 lines)
- tools/discern/README.md (+6 -2, 143 lines)
- tools/discern/audit.cjs (+19 -7, 121 lines)
- tools/discern/plan.cjs (+5 -3, 125 lines)
- tools/discern/reader-open.cjs (+74 -0, 74 lines)
- tools/discern/reader.cjs (+21 -4, 135 lines)
- tools/discern/run.cjs (+4 -3, 179 lines)
- tools/discern/tests/audit.test.cjs (+17 -0, 100 lines)
- tools/discern/tests/discern.test.cjs (+6 -0, 156 lines)
- tools/discern/tests/reader.test.cjs (+21 -0, 56 lines)

## Checked

- `node --test tools/discern/tests/*.test.cjs -> 48 passed, 0 failed; audit.cjs on night-final -> 10 of 85 results changed after closing`
- verdict: adopted (adopt if: All tests in tools/discern/tests pass, and the audit of night-final finds the 10 of 85 results that changed after closing.); result docs/harness-investigation/next-version/next-bench.md sha256 df8ce1d0728e; row in task_list/results.jsonl. Commit docs/harness-investigation/next-version/next-bench.md with the work: an item that needs this result starts once it is committed
- cost: 2 min from begin to finish; Claude tokens priced as 159,684 input tokens (input ×1: 6; cache write ×1.25: 0, ×2: 20,957; cache read ×0.1: 662,794; output ×5: 10,297); 1 session
- tests the diff adds: tools/discern/tests/audit.test.cjs::a single task is audited like a queue item, tools/discern/tests/discern.test.cjs::a stopped session without a token count is left out of the tokens, not counted as free, tools/discern/tests/reader.test.cjs::the open question avoids our report headings, tools/discern/tests/reader.test.cjs::open marks follow the marker, the control uses the other queue, and a weak result built on is counted
- new duplicate blocks: 0
- complexity share (functions over 10): 0.39 (was 0.39)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 1 in 727 words: bold-labels "3 items"
- repo structure, begin → now: code files 545 → 546; lines 71,994 → 72,144; median length 96; 90th percentile length 255; over 400 lines 27; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,893; internal imports 924 → 929; import cycles 7 → 8; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

The open reader has not yet been run on real reports.
