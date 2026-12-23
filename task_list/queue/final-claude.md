---
verdict: inconclusive
session: 8c586c1e-ffd7-4921-bfd5-ca614ebb4d8a
task: 145
id: final-claude
title: Final: the candidate also works on Claude
status: done
rank: 16
waits_on: final-long
adopt_if: Every item is closed on the board, no refusal loops, tokens per item are below fixed dev, and full marks are no more than 3 of 9 lower.
changed_by: 8c586c1e-ffd7-4921-bfd5-ca614ebb4d8a
---
# Final: the candidate also works on Claude

## Goal

Catch a break on Claude. About 27 million tokens and 35 minutes on Haiku.

## Plan

1. Check the token cap. 2. run.cjs check claude <chosen>. 3. run.cjs queue --client claude --passes 1 --width 3 --name night-claude --arms 167ecf8,<chosen>. 4. Audit scores. Write docs/harness-investigation/overnight-2026-12-23/final-claude.md.
