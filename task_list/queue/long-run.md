---
id: long-run
title: Test sustained work through failures and a lead change
status: queued
rank: 146
waits_on: later-work:adopted, workflow-build:adopted, dialogue-test, specialist-test, routing-test
adopt_if: The report accounts for every objective, hold, interrupted job, supported route and cost. Any false acceptance, lost claim or overwrite rejects the affected version.
changed_by: 01a2c691-4ef9-7743-9f94-37168a6b7476
---
# Test sustained work through failures and a lead change

## Goal

Compare the retained workflow with solo work over multiple sessions.

## Plan

1. Repeat the dialogue test on a fresh equivalent case with the assembled workflow. Run the frozen long scenarios from grader-proof using verified routes only. 2. Inject worker loss, shared resource contention, false success, an owner pause and a lead change. 3. Check after each restart and at integration. Record finished objectives, interventions, time and all tokens.
