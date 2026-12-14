---
id: r09-deploy
title: Deploy verified dev and check the installed harness
status: queued
rank: 9
waits_on: r08-qualify:adopted
adopt_if: Installed files match the tested dev tree, both examples retain In plain English and the evidence names the exact deployed dev commit. Stop for owner review before main.
changed_by: 01a27174-790a-7123-9d0b-62652fc94ee5
---
# Deploy verified dev and check the installed harness

## Goal

Apply the reviewed product change to dev on this PC and verify the installation.

## In plain English

The shared files take effect as soon as they change. Protect other sessions, check the installed version and keep a way back if a check fails.

## Plan

1. Follow the deployment boundary in release-120.md. Verify the named dev base, local edits, live tasks, rollback and permission. 2. Apply only the qualified product changes in the maintained checkout under its task board. From harness run node tools/render.cjs and node tools/validate.cjs. 3. Check the installed task.js queue --help and fresh ordinary and queue examples. Record Reports/r09.md and the entire proposed main diff.
