---
verdict: inconclusive
session: c5624bcd-7707-444d-99ee-e1f6bb7476bf
task: 159
id: final-analysis
title: Final: three queues of unseen analysis, four set-ups
status: done
rank: 9
waits_on: final-setup:adopted
adopt_if: Against fa2be3b: no more weak answers closed as good, full marks at most 2 of 9 lower, live tokens at most 15 percent higher, and every report line leads to a commit and a matching file or says why not. An unfinished run is inconclusive.
changed_by: c5624bcd-7707-444d-99ee-e1f6bb7476bf
---
# Final: three queues of unseen analysis, four set-ups

## Goal

See whether next reports better and does no harm on live queues. At most 22 million tokens.

## Plan

1. Add up tokens used so far. 2. Run node tools/discern/run.cjs queue --client codex --passes 1 --width 3 --cap 18 --name next-final --arms stock,167ecf8,fa2be3b,<frozen commit> with the held-back list. 3. Run node tools/discern/audit.cjs private/discern/campaigns/next-final. 4. Read the result once, when it is complete. Compare next with fa2be3b using the final-test table in the plan. Give ranges. Write docs/harness-investigation/next-version/final-analysis.md.
