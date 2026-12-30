---
id: "246"
title: Replay recent decisions from the records alone
status: done
session: 01a2c71b-7604-76a0-9648-eec90aa27a35
item: audit-rehearsal
files:
  - docs/harness-investigation/build/audit-rehearsal.md
  - tools/redesign/gate/audit-rehearsal.cjs
  - tools/redesign/audit-rehearsal.cjs
created: 2026-12-30
---
# Replay recent decisions from the records alone

## Goal

Can a fresh reader distinguish an actual result from an older result, a mock or an unsupported claim?

Adopt if: Every supported claim resolves to its last checked bytes and reproducible outcome. The reader flags all three faults and credits no unverified result. Hold disputed claims for repair.

## Plan

1. Use no benchmark calls. Run node --test tools/redesign/gate/audit.test.cjs. Give an independent reader the repository and records alone for tasks 232, 235, 237, 240 and 243. Check the item IDs first. 2. Match the request, latest decision, ownership, actual worker evidence, permissions, commands and checked bytes to git show and the ledger. Repeat safe checks on disposable copies. Separate missing from wrong proof. 3. Plant a replaced file, missing link and stale index on copies. Check the next permitted action after each. Record gaps before reusing claims. Preserve the later blind replay-audit.

## Files

- docs/harness-investigation/build/audit-rehearsal.md (+45 -0, 45 lines)
- tools/redesign/audit-rehearsal.cjs (+71 -0, 71 lines)

## Checked

- `node tools/redesign/audit-rehearsal.cjs and node --test tools/redesign/gate/audit.test.cjs -> matched the cited bytes and held every planted fault. Citation and freeze tests passed.`
- verdict: measured (adopt if: Every supported claim resolves to its last checked bytes and reproducible outcome. The reader flags all three faults and credits no unverified result. Hold disputed claims for repair.); result docs/harness-investigation/build/audit-rehearsal.md sha256 6524911861ed; row in task_list/results.jsonl. Commit docs/harness-investigation/build/audit-rehearsal.md with the work: an item that needs this result starts once it is committed
- cost: 14 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): 0 (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 1 in 1048 words: bold-labels "5 items"
- repo structure, begin → now: code files 322 → 329; lines 48,294 → 49,186; median length 100; 90th percentile length 298; over 400 lines 24; over 800 lines 4; deepest folder level 5; lines in repeated 6-line blocks 1,233; internal imports 412 → 427; import cycles 1; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)
- also changed, not this task's: 9 files (not judged)

## Left over

Recover host receipts, repeat the layout checks and repair archived links before reusing the claims. Keep the blind audit separate.
