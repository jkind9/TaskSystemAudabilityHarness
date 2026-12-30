---
verdict: adopted
session: 632b3925-1f18-4ede-a963-fe4262ae8520
task: 213
id: fix-new-files
title: List a new file on the open task without a command
status: done
rank: 18
waits_on: fix-bom
adopt_if: A session's only open task gains each new code file by itself. A write to an existing unlisted file, a second open task or another session's file is still refused. The tests show each case. The step comparison and the full suite pass.
changed_by: 632b3925-1f18-4ede-a963-fe4262ae8520
---
# List a new file on the open task without a command

## Goal

Save the turns that workers spend on files add for scripts they create themselves.

## Plan

1. In scripts/hooks/task-gate.js add a new, untracked code file to the session's only open task and let the write through. 2. Keep every refusal for existing files, several open tasks and files another session lists. 3. Say so in core/AGENTS.md and shorten the files add line. 4. Test each case. 5. Run the step comparison and the suite.
