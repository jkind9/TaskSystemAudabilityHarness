---
id: "221"
title: Prepare the four versions to compare
usage_receipt: 16058892365980df7b8ea215c8d394555c4a7ac8e5be0587729e90f67afb2f51
status: done
session: 632b3925-1f18-4ede-a963-fe4262ae8520
item: trial-versions
files:
  - tools/redesign/8-conductor/versions/**
  - tools/redesign/8-conductor/versions.cjs
  - docs/harness-investigation/build/trial-versions.md
created: 2026-12-27
---
# Prepare the four versions to compare

## Goal

Make four copies of private build b7b0d04 that differ by one addition each.

Adopt if: The diff between neighbouring versions shows only the named addition. Each version passes the harness suite. In a throwaway home each claims and finishes one item for both clients. The added reading cost of each version is recorded.

## Plan

1. Copy b7b0d04 to private/conductor-trial. Leave the redesign branch alone. 2. Version 1 is unchanged. Version 2 adds the lead instructions. Version 3 adds selective delegation. Version 4 adds independent acceptance and recovery. Write the text from How the lead works in docs/harness-investigation/redesign/conductor-trial.md. Do not paste the Conductor install block. 3. Use the same text for Claude Code and Codex. 4. Install each version in a throwaway home for both clients. Use no model.

## Files

- docs/harness-investigation/build/trial-versions.md (+27 -0, 27 lines)
- tools/redesign/8-conductor/trial.cjs (+138 -0, 138 lines)
- tools/redesign/8-conductor/versions.cjs (+91 -0, 91 lines)
- tools/redesign/8-conductor/versions/2-lead.md (+7 -0, 7 lines)
- tools/redesign/8-conductor/versions/3-helpers.md (+6 -0, 6 lines)
- tools/redesign/8-conductor/versions/4-acceptance.md (+5 -0, 5 lines)

## Checked

- `node tools/redesign/8-conductor/versions.cjs check -> exit 0`
- verdict: adopted (adopt if: The diff between neighbouring versions shows only the named addition. Each version passes the harness suite. In a throwaway home each claims and finishes one item for both clients. The added reading cost of each version is recorded.); result task_list/checks/221.json sha256 26901a04fae9; row in task_list/results.jsonl. Commit task_list/checks/221.json with the work: an item that needs this result starts once it is committed
- cost: 466 min from begin to finish; Claude tokens priced as 1,791,816 input tokens (input ×1: 12; cache write ×1.25: 0, ×2: 682,372; cache read ×0.1: 3,336,001; output ×5: 18,692); 1 session
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): 0.2 (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 618 words
- repo structure, begin → now: code files 311 → 313; lines 46,841 → 47,070; median length 100; 90th percentile length 299; over 400 lines 24; over 800 lines 4; deepest folder level 5; lines in repeated 6-line blocks 1,227; internal imports 383 → 390; import cycles 1; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)

## Left over

Built from 2f06f5c. If the frozen commit differs, run versions.cjs make again with it.
