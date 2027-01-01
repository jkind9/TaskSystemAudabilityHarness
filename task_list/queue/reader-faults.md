---
verdict: adopted
session: 458865af-8c39-43a9-8888-fd00ede82cb0
task: 284
id: reader-faults
title: Repair the faults the trials found in the readers and the session labels
status: done
rank: 7.1
waits_on: 
adopt_if: Each fault has a test that fails before the repair and passes after it. The saved candidate reading 3c6891aa no longer says that proof came before the last edit where the log shows the opposite. Marks of saved sessions do not change.
changed_by: 458865af-8c39-43a9-8888-fd00ede82cb0
---
# Repair the faults the trials found in the readers and the session labels

## Goal

Make the tracing and proof readings fair to every side before they are used again

## Plan

1. Accept an exact quote of under three words when it stands in the named file, such as '# pass 44'. 2. Let the proof script see tests that ran through task.js --run. 3. Give the reader and the script one meaning of 'after the last edit'. 4. Raise the limit of a tracing reading so that 14 pieces fit. 5. Say that the client gave up when it stops with 'Autocompact is thrashing', and charge what was really counted. Evidence: docs/harness-investigation/build/bigger-jobs.md. No model run. Saved campaigns stay untouched.
