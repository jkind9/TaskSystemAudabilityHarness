---
verdict: adopted
session: 8c586c1e-ffd7-4921-bfd5-ca614ebb4d8a
task: 136
id: screen-lean
title: Screen: is the lean candidate cheaper without being worse?
status: done
rank: 8
waits_on: cand-text
adopt_if: Tokens per item are at least 15% below fixed dev, every item is closed on the board, and full marks are no more than 3 of 18 below fixed dev. This screen cannot prove better answers.
changed_by: 8c586c1e-ffd7-4921-bfd5-ca614ebb4d8a
---
# Screen: is the lean candidate cheaper without being worse?

## Goal

Check steps 1 to 3 live before adding features. About 17 million tokens and 35 minutes on Luna.

## Plan

1. Commit the lean build in the clone. 2. run.cjs check codex <lean>. 3. run.cjs queue --client codex --passes 2 --name night-lean --arms stock,167ecf8,<lean>. 4. Audit and reader scores on the same runs. 5. If tokens did not fall, find which step failed to help and revert it. Write docs/harness-investigation/overnight-2026-12-23/screen-lean.md.
