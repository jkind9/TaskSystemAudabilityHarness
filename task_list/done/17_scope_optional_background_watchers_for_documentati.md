---
id: "17"
title: Scope optional background watchers for documentation and git
status: done
session: be5c6843-14dd-4321-8574-c133e9515648
files:
  - docs/watchers.md
  - FINDINGS.md
created: 2026-11-15
---
# Scope optional background watchers for documentation and git

## Goal

A written scope for opt-in watchers that keep docs current and commits regular, off by default, with costs, risks, a trial and build steps

## Plan

1. Read the harness, the 7-14 Nov performance notes and FINDINGS for evidence. 2. Write docs/watchers.md: problem, design, the two watchers, memory and context, opt-in, risks, trial, build steps, owner decisions. 3. Add a pointer item to FINDINGS suggested improvements. 4. Run the prose check on both.

## Files

- FINDINGS.md (+1 -0, 761 lines)
- docs/watchers.md (+233 -0, 233 lines)
- performance_notes (+48 -0, 48 lines)

## Checked

- `node -e prosePatterns(docs/watchers.md) -> 0 hits in 2,214 words, 0 sentences over 30 words; FINDINGS item 6 -> 0 hits in 117 words`
- cost: 3 min from begin to finish; Claude tokens 1,227,525 (fresh input 30,194, cache read 1,175,645, output 21,686; 1 session)
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 2440 words

## Left over

Nothing built. Six owner decisions listed at the end of docs/watchers.md (offer or not, propose or commit mode, remind mode in core or pack, where debt.jsonl lives, trial project, the earlier watcher setup to compare). Build steps 1-8 in docs/watchers.md, each a harness task.
