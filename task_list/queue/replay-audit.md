---
id: replay-audit
title: Reconstruct decisions without the conversation
status: queued
rank: 147
waits_on: later-work:adopted, language-test, coding-test, dialogue-test, trial-decision, gate-decision, specialist-test, routing-test, long-run, audit-rehearsal
adopt_if: Every critical claim opens the correct evidence and the reader reconstructs the latest instruction. Missing or disputed evidence blocks a positive recommendation.
changed_by: 01a2c691-4ef9-7743-9f94-37168a6b7476
---
# Reconstruct decisions without the conversation

## Goal

Test whether a fresh reader can establish exactly what happened.

## Plan

1. Give two fresh readers per unseen history only the repository and records. Require eight of eight correct replays per version per client with zero critical errors across complete, replaced-file, missing-link and stale-index histories. 2. Apply docs/evaluation.md against hidden truth. Verify commands, exact versions, ownership, approval scope and next action. 3. Run node --test tools/redesign/gate/audit.test.cjs. Separately verify every material release claim against the private ledger and the bytes checked after the last relevant edit. Distinguish missing from wrong proof.
