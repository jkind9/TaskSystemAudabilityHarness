---
verdict: adopted
session: 632b3925-1f18-4ede-a963-fe4262ae8520
task: 214
id: fix-finish-turns
title: End a finished item in fewer turns
status: done
rank: 19
waits_on: fix-new-files
adopt_if: When the last item closes, finish prints the end report itself. When the work is not committed it prints one command that commits everything. Tests show both. The step comparison and the full suite pass.
changed_by: 632b3925-1f18-4ede-a963-fe4262ae8520
---
# End a finished item in fewer turns

## Goal

Save the two or three turns that workers spend after finish on git status, git add and next.

## Plan

1. When finish closes the last item without --next, print the report that next would print. 2. Without --commit, print one git command that names the work files and the board files. 3. Say in core/AGENTS.md that finish prints the end report. 4. Test both. 5. Run the step comparison and the suite.
