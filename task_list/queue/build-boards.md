---
id: build-boards
title: Step 8: rehearse the board move
status: queued
rank: 42
waits_on: gate-decision:adopted,owner: approve a board migration rehearsal after adoption
adopt_if: IDs, history, claims, drafts, holds, evidence and next item are identical after the move.
changed_by: 37a3a83d-4ef6-4831-b89b-66890df56f4c
---
# Step 8: rehearse the board move

## Goal

Verify a copy before anyone moves live boards.

## Plan

1. Pause every writer. 2. Import a copy and compare. 3. On any difference reopen the untouched original. 4. Report the comparison. Keep live boards untouched until separate approval for the move. Installation and merge each require explicit approval.
