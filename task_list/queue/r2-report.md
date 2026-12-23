---
verdict: not-adopted
session: c5624bcd-7707-444d-99ee-e1f6bb7476bf
task: 164
id: r2-report
title: Round 2: keep the tool's report lines as they are
status: done
rank: 15
waits_on: 
adopt_if: After the control the tool's lines score at least as high as the messages as sent, and readers would build on no more weak results. A reading that fails twice makes it inconclusive.
changed_by: c5624bcd-7707-444d-99ee-e1f6bb7476bf
---
# Round 2: keep the tool's report lines as they are

## Goal

Stop workers dropping limits from the closing report. At most 0.8 million tokens.

## Plan

1. Change the closing instruction in the build. 2. Make an empty reader reply a failed reading that is asked once more. 3. Replay the three live queues of 1c82b25, four readings each, as sent against the tool's lines. 4. Write docs/harness-investigation/next-version/r2-report.md.
