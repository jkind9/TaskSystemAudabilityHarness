---
verdict: inconclusive
session: 8c586c1e-ffd7-4921-bfd5-ca614ebb4d8a
task: 144
id: final-long
title: Final: candidate against fixed dev and no harness
status: done
rank: 15
waits_on: screen-coding
adopt_if: The rule already in tasks.json, against fixed dev. Against plain Luna the candidate must also not be worse. Anything else is inconclusive.
changed_by: 8c586c1e-ffd7-4921-bfd5-ca614ebb4d8a
---
# Final: candidate against fixed dev and no harness

## Goal

Answer the main question with enough runs to decide. About 56 million tokens and 2 hours 45 minutes on Luna.

## Plan

1. Check the tokens spent so far against the cap. 2. run.cjs long --client codex --passes 3 --name night-final --arms stock,167ecf8,<chosen>. Use 2 passes if it starts after 04:00, and say that it finds fewer real gains. 3. Read the result once, when it is complete. Write docs/harness-investigation/overnight-2026-12-23/final-long.md.
