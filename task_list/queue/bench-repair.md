---
verdict: adopted
session: 458865af-8c39-43a9-8888-fd00ede82cb0
task: 268
id: bench-repair
title: Repair the faults the trial found in the benchmark
status: done
rank: 6.91
waits_on: trial-run:adopted
adopt_if: In a check without a model a session can delete its own files and use a Python temporary folder on all three sides and still cannot reach any private path. Refusals by finish are counted. Pip is listed apart from lookups. The report faults are corrected. A fresh checker agrees.
changed_by: 458865af-8c39-43a9-8888-fd00ede82cb0
---
# Repair the faults the trial found in the benchmark

## Goal

Can the benchmark run overnight without its own faults changing the result?

## Plan

1. Read docs/harness-investigation/build/trial-run.md first. Change only tools/discern and its tests. 2. Sessions could not delete their own files: 14 of 15 Remove-Item calls were refused on all three sides. It costs our builds more, because finish refused the candidate over a leftover draft. Reproduce it with a scripted session and no model. Find the cause in the container's permissions. The run's container has modify rights, so look at the delete right on the parent folder. 3. A Python temporary folder can be made but not written in. Find the cause and fix it without widening what a session can reach. 4. Repeat the isolation check from workers-ready.md on all three sides afterwards: private paths blocked, writes only in the run folder, nothing left on C:/tmp. 5. Count refusals by finish. List pip apart from real lookups. Correct the two report faults. Explain or state the 80,080 token gap. 6. Run every timed session with the same number of others beside it. 7. Choose tasks with room to differ from earlier grades, never from the trial's own result. 8. Have a fresh checker repeat 2 to 4. No model calls.
