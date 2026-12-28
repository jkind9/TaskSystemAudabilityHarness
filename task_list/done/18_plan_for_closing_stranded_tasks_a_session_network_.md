---
id: "18"
title: Plan for closing stranded tasks, a session network and optional watchers
status: done
session: be5c6843-14dd-4321-8574-c133e9515648
files:
  - PLAN.md
  - FINDINGS.md
created: 2026-11-15
---
# Plan for closing stranded tasks, a session network and optional watchers

## Goal

A review-ready PLAN.md at the root covering fixes, the session network, the watchers, golden-master scenarios, probes, token monitoring and go/no-go targets

## Plan

1. Write PLAN.md from the WACV evidence, the watcher scope and Claude Code's live-session files. 2. Point FINDINGS item 7 at the live-session check and PLAN.md. 3. Prose check both.

## Files

- FINDINGS.md (+2 -0, 762 lines)
- PLAN.md (+383 -0, 383 lines)
- docs/watchers.md (+233 -0, 233 lines)
- performance_notes (+48 -0, 48 lines)

## Checked

- `node -e prosePatterns(PLAN.md) -> 0 hits in 3,433 words, 0 sentences over 30 words; FINDINGS item 7 -> 0 hits; node --test task-system/tests/*.js -> 214 of 217 pass, 3 fail from this checkout's setup (2 need harness/ as its own git repo, 1 passes 33/33 with ECC_TASK_FLOW unset)`
- cost: 0 min from begin to finish; Claude tokens 554,145 (fresh input 2,868, cache read 549,000, output 2,277; 1 session)
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 6238 words

## Left over

Nothing built. 9 owner decisions at the end of PLAN.md. First build step: Part 0 (clean test baseline, fixed clock, scenario runner). WACV task 253 still open under a closed session. Nothing committed since task 16.
