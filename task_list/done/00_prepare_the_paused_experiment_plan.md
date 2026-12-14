---
id: "00"
title: Prepare the paused experiment plan
status: done
session: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
files:
  - task_list/SESSION.md
  - task_list/queue/**
created: 2026-12-14
---
# Prepare the paused experiment plan

## In plain English

The tested repair has yet to reach the shared installation. Keep the proposed work on a separate board while the owner reviews it. Check that nothing can start and that the older work stays intact.

The shared copy still lacks the tested repair. All 25 proposed steps are paused in a separate planning repository. No experiment started. Release 120 needs authorized deployment, installation checks and a reviewed main reconciliation. Wait for the release evidence and owner approval before making a candidate branch. Live work needs separate permission.

## Goal

Check the release evidence and save the proposed order, costs, dependencies and decision rules on a private planning board.

## Plan

1. Compare the release evidence, installation and main. 2. Save only the proposal and its holds. 3. Check the order, costs and blocks without running an experiment.

## Files

- none changed

## Checked

- `git diff --exit-code dev -- harness and git rev-list --left-right --count main...dev -> installed files match older dev and main trails it by 45 commits; Node board audit and task.js queue status --full -> all eight release results match their hashes. All 25 cards have explanations, 35 links resolve, dependencies are valid, 865 offline minutes add up, zero ready, zero claims and zero lanes`
- cost: 7 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0 (no Python or JavaScript files touched)
- prose patterns: 0 in 112 words
- repo structure, begin → now: code files 0; lines 0; median length 0; 90th percentile length 0; over 400 lines 0; over 800 lines 0; deepest folder level 0; lines in repeated 6-line blocks 0; internal imports 0; import cycles 0

## Left over

Release 120 needs authorized deployment, installation checks and a reviewed main reconciliation. Wait for the release evidence and owner approval before making a candidate branch. Live work needs separate permission.
