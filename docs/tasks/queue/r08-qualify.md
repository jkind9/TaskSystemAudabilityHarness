---
verdict: adopted
session: 01a273d4-21e6-7312-8801-9d140959a32e
task: 07
id: r08-qualify
title: Test the complete release and prepare rollback
status: done
rank: 8
waits_on: r07-handoff:adopted
adopt_if: Full results and limitations recorded. No unresolved release blocker or unrelated file. The exact proposed change and rollback are reproducible.
changed_by: 01a27174-790a-7123-9d0b-62652fc94ee5
---
# Test the complete release and prepare rollback

## Goal

Qualify a clean product change against dev and freeze the exact release files.

## In plain English

We need to see that the fixes work together. Test a clean copy, list anything still unverified and rehearse returning to the previous version.

## Plan

1. Follow docs/maintenance.md in the isolated release copy. From harness run node tools/render.cjs, node --test task-system/tests/*.js scripts/hooks/tests/*.js and node tools/validate.cjs with clean homes. 2. Check both ordinary and queued work from a fresh reader. Compare failures with dev. 3. Save Reports/r08.md with product-only diff, tested tree, rollback rehearsal and decision.
