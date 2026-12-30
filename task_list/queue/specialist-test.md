---
id: specialist-test
title: Prove prompt-to-game and ordinary code use the same workflow
status: queued
rank: 144
waits_on: later-work:adopted, workflow-build:adopted, grader-proof:adopted
adopt_if: Both domains share dispatch and evidence. Only affected checks reopen. Existing work is captured once. No game rules load for the export.
changed_by: 01a2c691-4ef9-7743-9f94-37168a6b7476
---
# Prove prompt-to-game and ordinary code use the same workflow

## Goal

Adapt a small example to B and verify reuse on another task.

## Plan

1. Use an isolated game fixture and an export fixture. Keep the separate game repository unchanged. 2. Route each through the same assignment and review path. 3. Run both transfer checks recorded by grader-proof. Change one input, withhold one capture and replay.
