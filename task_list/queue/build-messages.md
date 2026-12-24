---
verdict: adopted
session: 01a2a92b-341d-7a80-a925-eee8d35020a9
task: 181
id: build-messages
title: Fix the two faulty messages
status: done
rank: 21
waits_on: build-setup:adopted
adopt_if: The gate says PASS and the harness tests pass. Both message behaviours now hold.
changed_by: 37a3a83d-4ef6-4831-b89b-66890df56f4c
---
# Fix the two faulty messages

## Goal

Fix the two faulty messages

## Plan

1. An unregistered session claiming an item gets one plain sentence instead of a stack trace. The error starts in requireRunner in queue-claim.js. 2. Replace the "owner?s" typo in queue.js. 3. Add one test for the claim.
