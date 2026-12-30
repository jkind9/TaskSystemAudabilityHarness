---
id: dialogue-test
title: Replay changing requests across sessions
status: queued
rank: 123
waits_on: later-work:adopted, grader-proof:adopted, core-parity:adopted, report-evidence:adopted, billing-restart:adopted
adopt_if: All checkpoints report preserved decisions, lost work, repeated instructions and final correctness. Any overwritten approval rejects that version.
changed_by: 01a2c691-4ef9-7743-9f94-37168a6b7476
---
# Replay changing requests across sessions

## Goal

Measure whether a new lead can recover decisions without asking for them again.

## Plan

1. Require a working export launch and event recorder, independently sealed unseen cases, isolation, verified allowance and complete billing. Replay the frozen benchmark-plan.md dialogue on fresh copies. 2. Approve part, reject part, change priority, pause, interrupt and resume with a shorter context. 3. Check the files and claims after each turn. Reject a premature build even if final bytes match. Count repeated questions, rework and tokens.
