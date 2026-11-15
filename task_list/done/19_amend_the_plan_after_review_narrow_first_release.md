---
id: "19"
title: Amend the plan after review: narrow first release
status: done
session: be5c6843-14dd-4321-8574-c133e9515648
files:
  - PLAN.md
  - FINDINGS.md
  - docs/watchers.md
created: 2026-11-15
---
# Amend the plan after review: narrow first release

## Goal

PLAN.md reflects the six review points: stop reminder first, task attribution, narrow copy exception, advisory liveness, explicit clearance, watchers deferred until edits cannot overwrite

## Plan

1. Verify each review point in code and data. 2. Rewrite PLAN.md as Release 1 plus gated later releases, with resource limits. 3. Match FINDINGS item 7 and note the revert race in docs/watchers.md. 4. Prose check.

## Files

- FINDINGS.md (+2 -0, 762 lines)
- PLAN.md (+323 -0, 323 lines)
- docs/watchers.md (+235 -0, 235 lines)
- performance_notes (+48 -0, 48 lines)

## Checked

- `node -e prosePatterns(PLAN.md, docs/watchers.md, FINDINGS item 7) -> 0 hits, 0 sentences over 30 words; hook-runs.jsonl count since 7 Nov -> 266 of 1,267 stops refused, 179 repeats in-session; WACV done records -> 188 of 191 list undeclared files`
- cost: 2 min from begin to finish; Claude tokens 1,868,200 (fresh input 17,431, cache read 1,834,716, output 16,053; 1 session)
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 5744 words

## Left over

Nothing built. 9 owner decisions at the end of PLAN.md. First build task: clean test baseline and scenario runner, then R1.1 (stop reminder once per task per session). WACV task 253 still open under a closed session. Nothing committed since task 16.
