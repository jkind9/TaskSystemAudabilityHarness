---
id: language-test
title: Test whether model readers recover the facts and next action
status: queued
rank: 121
waits_on: later-work:adopted, grader-proof:adopted, core-parity:adopted, report-evidence:adopted, billing-restart:adopted
adopt_if: The report separates comprehension, action errors, cost and preference with complete denominators. Any missing human evidence is explicit.
changed_by: 01a2c691-4ef9-7743-9f94-37168a6b7476
---
# Test whether model readers recover the facts and next action

## Goal

Compare matched reports using factual questions and next actions.

## Plan

1. Require a working free-text runner, independently sealed unseen logs, isolated writers and readers, verified allowance and complete billing. Follow benchmark-plan.md for both reader calibrations and the frozen schedule. 2. Check the baseline, outcome, limits and next action against the logs. Reject invented passes. 3. Count wrong actions, unsupported claims, missing facts and tokens per correct report. Separate factual scores, blind model preferences and any human evidence.
