---
id: codex-lead-bug
title: Find out why Codex could not run the queue
status: queued
rank: 18
waits_on: 
adopt_if: The report holds the exact refusal, the command that caused it, and the approval and sandbox settings in force. A Codex session then claims and finishes three queue items in a row without a blocked step, or the page says precisely what still blocks it and who can change that.
changed_by: 632b3925-1f18-4ede-a963-fe4262ae8520
---
# Find out why Codex could not run the queue

## Goal

The owner reports that Astra, a Codex model, could not run an orchestration queue. It was apparently blocked by the environment's approval restrictions. Nobody has reproduced it yet.

## Plan

1. Read HANDOVER.md. 2. On a throwaway board, have Codex run queue status, begin --from, a file write, finish --commit and next. Save every refusal word for word with its approval policy and sandbox mode. 3. Separate three causes: the Codex sandbox or approval policy, our own hooks, and our task command. 4. If ours is at fault, fix it on the redesign branch before the freeze. If Codex's settings are, write down the smallest setting that works. Never weaken approvals on a live profile without the owner.
