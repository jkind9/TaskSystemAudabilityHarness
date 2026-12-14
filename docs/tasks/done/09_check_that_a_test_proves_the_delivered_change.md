---
id: "09"
title: Check that a test proves the delivered change
status: done
session: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
item: p10-proof
files:
  - study/proof.test.cjs
  - harness/task-system/tests/test_verified_check.js
  - harness/task-system/tests/test_finish_inputs.js
  - harness/task-system/tests/queue-fixture.js
  - Reports/p10.txt
created: 2026-12-14
---
# Check that a test proves the delivered change

## In plain English

A green check can test nothing or describe older files. Break the promised behaviour on purpose and see whether the check fails. Repeat the proof on a fresh copy.

Both repairs passed in new checkouts. The planted defect failed, as did later edits. Verification did not rerun either successful proof. Keep the existing path. Only declared inputs and real assertions are covered. Hidden dependencies still require a separate review.

## Goal

Improve the ordinary proof path only if the fixed version leaves a reproducible gap.

Adopt if: Reject all empty, stale and failing controls. The test catches every planted fault and accepts both sound repairs. One original successful run supplies proof that a fresh reader can reproduce without extra routine steps.

## Plan

1. Compare a real failing case before repair with a valid alternative after it. Bind execution, command, directory, exit, asserted values, working hashes and committed inputs to the delivered revision.
2. Run `node --test study/proof.test.cjs harness/task-system/tests/test_verified_check.js harness/task-system/tests/test_finish_inputs.js`. Try an empty success, a planted defect, an edit after success, a missing dependency and changed line endings.
3. Recheck the cited evidence from a clean checkout. Count duplicate executions, false approvals, omissions and handoff steps. If dev already passes, keep it.

Estimate: 35 min offline.

## Files

- Reports/p10.txt (+34 -0, 34 lines)
- study/proof.test.cjs (+39 -0, 39 lines)

## Checked

- `node --test study/proof.test.cjs harness/task-system/tests/test_verified_check.js harness/task-system/tests/test_finish_inputs.js -> all checks passed with stable input hashes. See Reports/p10.txt for named results.`
- verdict: measured (adopt if: Reject all empty, stale and failing controls. The test catches every planted fault and accepts both sound repairs. One original successful run supplies proof that a fresh reader can reproduce without extra routine steps.); result Reports/p10.txt sha256 d4721183f1e4; row in docs/tasks/results.jsonl. Commit Reports/p10.txt with the work: an item that needs this result starts once it is committed
- cost: 1 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: study/proof.test.cjs::two sound repairs survive a new checkout without re-executing the original proof
- new duplicate blocks: 0
- complexity share (functions over 10): 0 (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 559 words
- repo structure, begin → now: code files 419 → 420; lines 56,888 → 56,927; median length 89; 90th percentile length 279 → 275; over 400 lines 25; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,763 → 3,775; internal imports 534 → 535; import cycles 3; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/tests/queue-fixture.js (by 26 files)
- repo repetition counts matching lines across the checkout. The duplicate check needs 6 meaningful added lines in one run.

## Left over

Only declared inputs and real assertions are covered. Hidden dependencies still require a separate review.
