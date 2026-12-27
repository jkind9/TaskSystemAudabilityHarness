---
verdict: inconclusive
session: 632b3925-1f18-4ede-a963-fe4262ae8520
task: 217
id: second-look
title: Look again at token use after the fixes
status: done
rank: 20
waits_on: fix-bom:adopted,fix-new-files,fix-finish-turns,fix-group-turns,fix-unreadable:adopted,style-pilot
adopt_if: All 18 runs are accounted for. The report gives tokens, scores, refusals and turns per session beside the first look. Nine tasks can warn but cannot prove a win.
changed_by: 632b3925-1f18-4ede-a963-fe4262ae8520
---
# Look again at token use after the fixes

## Goal

Check that the fixes removed the refusals and that accuracy did not fall, before the large comparison.

## Plan

1. Run quick with dev and the new tip, cap 35 million. 2. Compare turns, refusals and scores with early-look. 3. If accuracy looks worse, find the change that caused it and revert it.
