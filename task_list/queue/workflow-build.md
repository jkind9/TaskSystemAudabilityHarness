---
id: workflow-build
title: Assemble the smallest supported workflow in isolation
status: queued
rank: 143
waits_on: later-work:adopted, trial-decision, workflow-spec:adopted, route-plan:adopted, core-parity:adopted, grader-proof:adopted, gate-decision
adopt_if: A reproducible revision supports the retained choices. The core works alone. Frozen hashes still match. An adverse core decision stays visible.
changed_by: 01a2c691-4ef9-7743-9f94-37168a6b7476
---
# Assemble the smallest supported workflow in isolation

## Goal

Build the optional B workflow without altering the frozen builds.

## Plan

1. Review trial-decision and gate-decision. Retain only supported behaviours. 2. In an isolated experiment implement B using existing commands first. Test solo, selective delegation, independent acceptance and recovery. 3. Run the recorded suite and recheck that A loads no specialist instructions.
