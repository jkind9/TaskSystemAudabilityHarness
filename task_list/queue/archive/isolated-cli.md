---
verdict: adopted
session: 01a2c6b4-bb20-7d43-b72f-a598427977eb
task: 229
id: isolated-cli
title: Keep scratch instructions on the tested command
status: done
rank: 4
waits_on: codex-lead-bug
adopt_if: Printed guidance selects the invoked build for claim and finish. A fresh scratch replay verifies the committed marker. No live changes.
changed_by: 01a2c6b4-bb20-7d43-b72f-a598427977eb
---
# Keep scratch instructions on the tested command

## Goal

Does a printed command switch builds because of a fixed path or the launch profile? Test only disposable copies. No model calls.

## Plan

1. Reproduce the path from codex-lead-bug on 2f06f5c and compare both launch locations. 2. Replay printed commands under a path with spaces. Check the intended CLI handles the claim and finish without touching the live home. 3. If a fix is needed test one isolated change against its parent and run the suite. Retain failure evidence.
