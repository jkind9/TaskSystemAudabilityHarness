---
verdict: adopted
session: 632b3925-1f18-4ede-a963-fe4262ae8520
task: 216
id: fix-group-turns
title: Ask workers to group steps in one turn
status: done
rank: 19
waits_on: fix-finish-turns
adopt_if: The working rules say it in at most two sentences. The step comparison and the full suite pass. The second look at token use reports the turns per session.
changed_by: 632b3925-1f18-4ede-a963-fe4262ae8520
---
# Ask workers to group steps in one turn

## Goal

Every turn rereads the whole conversation, so fewer turns cost fewer tokens. In the first look 25 turns in 9 sessions could have been joined to the turn before.

## Plan

1. Add one rule to core/AGENTS.md: send a script and the command that runs it together, and group independent commands. 2. Run the step comparison and the suite.
