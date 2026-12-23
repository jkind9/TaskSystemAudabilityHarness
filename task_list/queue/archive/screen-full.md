---
verdict: not-adopted
session: 8c586c1e-ffd7-4921-bfd5-ca614ebb4d8a
task: 141
id: screen-full
title: Screen: do the new checks earn their tokens?
status: done
rank: 13
waits_on: cand-structure
adopt_if: Choose the full build if false successes fall by at least 3 of 18 against lean and its tokens per item stay at or below fixed dev. Otherwise choose the lean build.
changed_by: 8c586c1e-ffd7-4921-bfd5-ca614ebb4d8a
---
# Screen: do the new checks earn their tokens?

## Goal

Compare the lean and full candidates live. About 17 million tokens and 35 minutes on Luna.

## Plan

1. Commit the full build in the clone. 2. run.cjs check codex <full>. 3. run.cjs queue --client codex --passes 2 --name night-full --arms <lean>,<full>,167ecf8. 4. Audit and reader scores. 5. Choose one build for the final run by the bar, and record the choice before that run starts. Write docs/harness-investigation/overnight-2026-12-23/screen-full.md.
