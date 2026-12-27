---
verdict: adopted
session: 632b3925-1f18-4ede-a963-fe4262ae8520
task: 208
id: fix-verdict
title: Let a queue item name the check that decides its verdict
status: done
rank: 28
waits_on: 
adopt_if: On the new build gate-check.cjs shows no miss in three identical rounds when the item names its check. An item without a named check behaves as before. The step comparison passes, the full suite passes, and the text to read stays within 60% of dev's.
changed_by: 632b3925-1f18-4ede-a963-fe4262ae8520
---
# Let a queue item name the check that decides its verdict

## Goal

Stop a worker's word, or an empty script, from releasing dependent work.

## Plan

1. In private/redesign-build let queue add take --check with a command and store it on the item. 2. For such an item finish accepts adopted only from --run with exactly that command. Show the command in the item brief. 3. Add one test. 4. Give VERIFY and A a named check in tools/redesign/8-conductor/gate-check.cjs and rerun it. 5. Run the step comparison and the suite. Commit one change on redesign.
