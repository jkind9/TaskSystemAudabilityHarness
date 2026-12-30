---
id: release-review
title: Deliver the tested release and rollback plan for owner review
status: queued
rank: 51
waits_on: release-package:adopted,build-boards:adopted
adopt_if: The owner can reproduce the recommendation and reverse each proposed change. Live installation, board migration and publication are separate decisions.
changed_by: 01a2c691-4ef9-7743-9f94-37168a6b7476
---
# Deliver the tested release and rollback plan for owner review

## Goal

Give the owner a reproducible decision before changing any live system.

## Plan

1. Verify the package hashes, rehearsal and git diff --check. 2. Publish no changes. Prepare the exact release notes, supported pairings, known gaps, recovery steps and separate approval requests. 3. Record the decision in PROJECT_PLAN.md and HANDOVER.md.
