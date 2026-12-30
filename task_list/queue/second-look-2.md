---
id: second-look-2
title: Compare token use and scores with dev on the frozen build
status: queued
rank: 9
waits_on: practice-again, workers-ready:adopted, quota-restart:adopted
adopt_if: All 18 runs are accounted for. The report gives tokens, scores, refusals and turns per session beside the first look. Nine tasks can warn but cannot prove a win.
changed_by: 632b3925-1f18-4ede-a963-fe4262ae8520
---
# Compare token use and scores with dev on the frozen build

## Goal

Check that the fixes removed the refusals and that accuracy did not fall, before the large comparison.

## Plan

1. Check the practice verdict. Verify the quick runner's own nine inputs, isolation, Haiku allowance and complete metering before launch. Run node tools/discern/run.cjs quick --old c423e6b --new <frozen commit> --client claude --cap 35 --name second-look-2. 2. Compare turns, refusals and scores with docs/harness-investigation/build/early-look.md. node tools/discern/turns.cjs prints the turns. 3. If accuracy looks worse, isolate the cause in a disposable copy. Keep both named commits intact and queue a verified repair if needed.
