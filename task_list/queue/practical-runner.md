---
verdict: measured
session: 01a2c71b-7604-76a0-9648-eec90aa27a35
task: 248
id: practical-runner
title: Rehearse the real study runner starting with factual reports
status: done
rank: 17.25
waits_on: grader-proof:adopted,core-parity:adopted
adopt_if: A reviewer can reproduce each readiness decision. Require working endpoints and detection of all critical faults for each credited study. Hold an unproved study independently. Only a separate custodian may seal unseen cases.
changed_by: 01a2c6b4-bb20-7d43-b72f-a598427977eb
---
# Rehearse the real study runner starting with factual reports

## Goal

Can real output be judged independently before unseen cases are sealed?

## Plan

1. Zero benchmark calls. Run node tools/redesign/practice/rehearse.cjs docs/harness-investigation/build/grader-proof.md. Use disposable public cases only. Locate or prepare the smallest real runner and independent checks. Start with free text, missing or contradictory evidence, stale claims, invented passes, limits and wrong next actions. Score preference separately. 2. Exercise dirty-tree edits, nonempty hidden tests, fresh extensions and export launches through holds and restarts. Test two valid alternatives and critical faults per study. 3. Record executable commands, isolation, event capture, frozen schedule, external grader and independent sealing procedure per study. Queue scoped repairs for missing paths. Never reuse rehearsal cases.
