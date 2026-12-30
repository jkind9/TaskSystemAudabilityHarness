---
verdict: adopted
session: 01a2c6b4-bb20-7d43-b72f-a598427977eb
task: 232
id: grader-proof
title: Test the graders before testing models
status: done
rank: 9
waits_on: benchmark-plan:adopted
adopt_if: Each grader accepts valid alternatives and rejects planted faults. No hidden answer reaches a builder. A clean rehearsal verifies counts and meters.
changed_by: 01a2c691-4ef9-7743-9f94-37168a6b7476
---
# Test the graders before testing models

## Goal

Show that the checks catch bad outcomes and accept alternative correct work.

## Plan

1. Run node tools/redesign/8-conductor/cases.test.cjs and node --test tools/redesign/gate/audit.test.cjs. 2. Add missing fixtures and runnable graders from benchmark-plan. Plant wrong, stale, omitted, contradictory and valid alternatives. 3. Rehearse the full schedule without model calls. Record exact commands and hashes.
