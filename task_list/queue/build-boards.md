---
id: build-boards
title: Step 8: rehearse the board move
status: queued
rank: 50
waits_on: gate-decision:adopted,release-package:adopted,owner: approve a rehearsal on a copy only
adopt_if: IDs, history, claims, drafts, holds, evidence and next item are identical after the move.
changed_by: 01a2c691-4ef9-7743-9f94-37168a6b7476
---
# Step 8: rehearse the board move

## Goal

Verify a copy before anyone moves live boards.

## Plan

1. Verify owner approval and use an isolated copy with no active writers. 2. Import and compare IDs, claims, holds, drafts, history, evidence and the next offer. 3. On any difference reopen the untouched original. 4. Report the comparison. Keep live boards untouched until separate approval for the move. Installation and merge each require explicit approval.
