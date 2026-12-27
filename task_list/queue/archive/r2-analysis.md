---
skipped_because: The owner prohibited this run. The second round is closed.
id: r2-analysis
title: Round 2: two more queues of unseen analysis
status: skipped
rank: 18
waits_on: r2-coding,owner: closed round. Do not start. Await the owner’s decision on the four old items
adopt_if: Over all five queues against fa2be3b: no more weak answers closed as good, full marks at most 3 of 15 lower, tokens at most 15 percent higher, every report line leads to a commit holding the scored file or says why not. An unfinished run is inconclusive.
changed_by: 01a2a92b-341d-7a80-a925-eee8d35020a9
---
# Round 2: two more queues of unseen analysis

## Goal

Settle the analysis and token goals with more pairs. At most 14 million tokens.

## Plan

1. Pick two queues of three from the seven unseen tasks left, by a fixed seed. 2. Run fa2be3b and the new build on them. 3. Audit, and check each report line against its commit. 4. Judge together with the three finished pairs of next-final, and report the new queues alone too. Write docs/harness-investigation/next-version/r2-analysis.md.
