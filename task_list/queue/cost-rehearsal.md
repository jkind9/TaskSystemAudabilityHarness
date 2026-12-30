---
verdict: not-adopted
session: 01a2c71b-7604-76a0-9648-eec90aa27a35
task: 245
id: cost-rehearsal
title: Check the whole team bill through a restart
status: done
rank: 16.25
waits_on: practice-compat:adopted,grader-proof:adopted
adopt_if: All known charges count once. Unknown usage or quota stops new work across restart. Report each unsupported path separately. Invented receipts never clear real spending.
changed_by: 01a2c6b4-bb20-7d43-b72f-a598427977eb
---
# Check the whole team bill through a restart

## Goal

Can each study account for actual work and stop dispatch when spend becomes unknown?

## Plan

1. Zero benchmark calls. Run node --test tools/discern/tests/meter.test.cjs tools/redesign/practice/grade.test.cjs. Exercise the actual dispatch and resume paths with disposable receipts. Include lead, child, reader, cache, retry, failure, timeout, double counting, omitted charges and quota. 2. Compare requested and observed model, effort, host jobs, price basis, provider subtotals, waiting and elapsed time. Divide all charges by independently accepted outcomes. Show zero successes. 3. Apply practice-compat to original pilots and reservation rules to new studies. Use only available authorised evidence for real allowance and limits. Record gaps per client and study. Require a fresh check before dispatch.
