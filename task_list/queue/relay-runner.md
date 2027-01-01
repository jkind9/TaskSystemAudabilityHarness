---
id: relay-runner
title: Extend the runner to work that passes through six sessions
status: queued
rank: 6.1
waits_on: 
adopt_if: A scripted client finishes six sessions in the container. Each session sees only its own message. Tokens of all sessions add up. Planted faults of every serious kind are found. All tests pass.
changed_by: 458865af-8c39-43a9-8888-fd00ede82cb0
---
# Extend the runner to work that passes through six sessions

## Goal

Run one project through six fresh sessions on every side, and mark each day and the end

## Plan

1. Follow docs/harness-investigation/build/relay.md. 2. Add a relay kind beside team and handover. 3. Mark each day from saved copies. 4. Prove it without a model in the container checks.
