---
verdict: not-adopted
session: 632b3925-1f18-4ede-a963-fe4262ae8520
task: 207
id: trial-gate
title: Test whether a wrong verdict can release dependent work
status: done
rank: 27
waits_on: 
adopt_if: In three identical runs B can start only after a valid saved 2. It stays held for the 9 and for the missing, stale, conflicting and interrupted cases. C can start in every case. Any miss is not adopted and names the gap.
changed_by: 29b0edf4-2108-437c-bd8f-9aa97040d8f5
---
# Test whether a wrong verdict can release dependent work

## Goal

Find out whether a worker's wrong adopted verdict releases dependent work on private build b7b0d04, and whether a separate scripted check stops it.

## Plan

1. Read docs/harness-investigation/redesign/conductor-trial.md. Write tools/redesign/8-conductor/gate-check.cjs using the build's queue-fixture.js in throwaway repositories. 2. Replay the fault on main 0c3e9d1 and on b7b0d04. A worker adopts error 9 against a limit of 2 and commits. Record whether B is offered and whether a direct claim works. 3. Wire A, then VERIFY on A:result, then B on VERIFY:adopted. VERIFY finishes with --run on a script that reads A's saved file. Leave C without a wait. 4. Try a saved 2, a 9, a missing value, a stale result, a conflicting measurement and an interrupted verifier. Check the offer and a direct claim each time. Use no model.
