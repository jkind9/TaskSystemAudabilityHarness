---
id: "245"
title: Check the whole team bill through a restart
status: done
session: 01a2c71b-7604-76a0-9648-eec90aa27a35
item: cost-rehearsal
files:
  - docs/harness-investigation/build/cost-rehearsal.md
  - tools/discern/tests/cost-rehearsal.test.cjs
created: 2026-12-30
---
# Check the whole team bill through a restart

## Goal

Can each study account for actual work and stop dispatch when spend becomes unknown?

Adopt if: All known charges count once. Unknown usage or quota stops new work across restart. Report each unsupported path separately. Invented receipts never clear real spending.

## Plan

1. Zero benchmark calls. Run node --test tools/discern/tests/meter.test.cjs tools/redesign/practice/grade.test.cjs. Exercise the actual dispatch and resume paths with disposable receipts. Include lead, child, reader, cache, retry, failure, timeout, double counting, omitted charges and quota. 2. Compare requested and observed model, effort, host jobs, price basis, provider subtotals, waiting and elapsed time. Divide all charges by independently accepted outcomes. Show zero successes. 3. Apply practice-compat to original pilots and reservation rules to new studies. Use only available authorised evidence for real allowance and limits. Record gaps per client and study. Require a fresh check before dispatch.

## Files

- docs/harness-investigation/build/cost-rehearsal.md (+90 -0, 90 lines)
- tools/discern/tests/cost-rehearsal.test.cjs (+164 -0, 164 lines)

## Checked

- `node --test tools/discern/tests/meter.test.cjs tools/redesign/practice/grade.test.cjs -> 39 passed. node --test --test-reporter=spec tools/discern/tests/cost-rehearsal.test.cjs -> two diagnostics reproduced the faults three times. Independent review confirmed quota did not stay blocked.`
- verdict: not-adopted (adopt if: All known charges count once. Unknown usage or quota stops new work across restart. Report each unsupported path separately. Invented receipts never clear real spending.); result docs/harness-investigation/build/cost-rehearsal.md sha256 0df0139dc209; row in task_list/results.jsonl. Commit docs/harness-investigation/build/cost-rehearsal.md with the work: an item that needs this result starts once it is committed
- cost: 10 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: tools/discern/tests/cost-rehearsal.test.cjs::team bill and independent grade using invented charges, tools/discern/tests/cost-rehearsal.test.cjs::reproduce current restart gaps without launching any client
- new duplicate blocks: 0
- complexity share (functions over 10): 0 (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 5 in 1337 words: same-opening "the", same-opening "the", same-opening "the", same-opening "the", bold-labels "3 items"
- repo structure, begin → now: code files 322 → 328; lines 48,294 → 48,994; median length 100; 90th percentile length 298; over 400 lines 24; over 800 lines 4; deepest folder level 5; lines in repeated 6-line blocks 1,233; internal imports 412 → 421; import cycles 1; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)
- also changed, not this task's: 6 files (not judged)

## Left over

Repair persistent spending stops and attempt histories. Prove disjoint charges, reservations and real allowance before dispatch.
