---
verdict: not-adopted
session: 01a2c71b-7604-76a0-9648-eec90aa27a35
task: 249
id: delegation-rehearsal
title: Test delegation, exclusive ownership and independent acceptance
status: done
rank: 18
waits_on: cross-routing,trial-decision:adopted,board-integrity:adopted,trial-plan:adopted
adopt_if: The independent check detects every unsafe transition and verifies safe alternatives. No second writer, lost draft or false pass. Retain the simpler workflow and exclude each unproved route until live evidence exists.
changed_by: 01a2c6b4-bb20-7d43-b72f-a598427977eb
---
# Test delegation, exclusive ownership and independent acceptance

## Goal

Can a second writer or a misleading local pass defeat the proposed workflow?

## Plan

1. Zero benchmark calls. Run node tools/redesign/8-conductor/cases.test.cjs and node --test tools/redesign/practice/grade.test.cjs. Compare actual runner hashes with trial-plan. Use isolated scratch boards. 2. Rehearse independent and overlapping edits, holds, interruption, stale handles, missing child bills, unused returns and a broken joined result. Repeat timing and ordering three times. 3. Check claims before writes and integrated bytes after release. Record actual versus simulated evidence. Identify a scoped repair or a fresh matched Conductor and route test only if launch controls can be met. Keep the original inconclusive results.
