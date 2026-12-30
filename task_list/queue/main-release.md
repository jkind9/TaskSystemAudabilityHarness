---
id: main-release
title: Merge dev into main
status: queued
rank: 15
waits_on: dev-trial:adopted,owner: approve the merge to main
adopt_if: A clean install from main passes its check. The previous release can be restored.
changed_by: 91b5b0a9-96e0-4fc2-9830-0e3ceb8fbffb
---
# Merge dev into main

## Goal

Is it ready to publish?

## Plan

1. Check the public diff for private text and credentials. 2. Merge dev into main. Update the README and install guide. 3. Install from main in a clean home.
