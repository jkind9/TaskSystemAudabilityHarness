---
id: "226"
title: Find out why Codex could not run the queue
status: done
session: 01a2c6b4-bb20-7d43-b72f-a598427977eb
item: codex-lead-bug
files:
  - docs/harness-investigation/build/codex-lead-bug.md
created: 2026-12-30
---
# Find out why Codex could not run the queue

## Goal

The owner reports that Astra, a Codex model, could not run an orchestration queue. It was apparently blocked by the environment's approval restrictions. Nobody has reproduced it yet.

Adopt if: The report holds the exact refusal, the command that caused it, and the approval and sandbox settings in force. A Codex session then claims and finishes three queue items in a row without a blocked step, or the page says precisely what still blocks it and who can change that.

## Plan

1. Read HANDOVER.md. 2. On a throwaway board, have Codex run queue status, begin --from, a file write, finish --commit and next. Save every refusal word for word with its approval policy and sandbox mode. 3. Distinguish shell startup from approval policy, hooks and task command failures. 4. If ours is at fault, fix it on the redesign branch before the freeze. If Codex's settings are, write down the smallest setting that works. Never weaken approvals on a live profile without the owner.

## Files

- docs/harness-investigation/build/codex-lead-bug.md (+69 -0, 69 lines)

## Checked

- `git show, git rev-parse and Get-FileHash -> scratch markers matched their commits, parents and recorded hashes. Independent review confirmed the log and commits.`
- verdict: adopted (adopt if: The report holds the exact refusal, the command that caused it, and the approval and sandbox settings in force. A Codex session then claims and finishes three queue items in a row without a blocked step, or the page says precisely what still blocks it and who can change that.); result docs/harness-investigation/build/codex-lead-bug.md sha256 336262e08bb5; row in task_list/results.jsonl. Commit docs/harness-investigation/build/codex-lead-bug.md with the work: an item that needs this result starts once it is committed
- cost: 7 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 2 in 693 words: same-opening "the", same-opening "the"
- repo structure, begin → now: code files 313; lines 47,070; median length 100; 90th percentile length 299; over 400 lines 24; over 800 lines 4; deepest folder level 5; lines in repeated 6-line blocks 1,227; internal imports 390; import cycles 1; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)
- also changed, not this task's: 2 files (not judged)

## Left over

The host administrator can check ordinary Windows shell startup. Board-integrity covers stale pages. Isolated-cli covers the printed path.
