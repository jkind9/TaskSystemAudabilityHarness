---
id: dev-trial
title: Use the smaller core on dev
status: queued
rank: 14
waits_on: release-review:adopted,owner: approve installing the smaller core on dev
adopt_if: Ten real sessions across both clients finish without lost work or a lost claim. The owner is content to keep it.
changed_by: 91b5b0a9-96e0-4fc2-9830-0e3ceb8fbffb
---
# Use the smaller core on dev

## Goal

Does it hold up in real sessions?

## Plan

1. Install from the reviewed package with the way back ready. 2. Use it for real work on both clients. Log every refusal and lost claim and manual fix. 3. Go back at the first lost claim or lost work.
