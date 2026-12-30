---
id: "268"
title: Repair the faults the trial found in the benchmark
usage_receipt: b5cdfea7bc41730bc5bf8c8f525fb642a701b70a303533d73acc89e2757eeaf4
status: done
session: 458865af-8c39-43a9-8888-fd00ede82cb0
item: bench-repair
files:
  - tools/discern/run.cjs
  - tools/discern/coding.cjs
  - tools/discern/worker.cjs
  - tools/discern/meter.cjs
  - tools/discern/plan.cjs
  - tools/discern/tasks.json
  - tools/discern/README.md
  - tools/discern/container.cjs
  - tools/discern/watch.cjs
  - tools/discern/tests/container.test.cjs
  - tools/discern/tests/watch.test.cjs
  - tools/discern/tests/discern.test.cjs
  - tools/discern/tests/coding.test.cjs
  - tools/discern/tests/meter.test.cjs
  - docs/harness-investigation/build/bench-repair.md
  - private/bench-repair/removes.cjs
  - private/bench-repair/probe.cjs
  - private/bench-repair/probe.py
  - private/bench-repair/probe.ps1
  - private/bench-repair/drive.cjs
  - private/bench-repair/grades.cjs
  - private/bench-repair/drive2.cjs
  - private/bench-repair/mod.psm1
  - tools/discern/container/modules/Microsoft.PowerShell.Management/Microsoft.PowerShell.Management.psm1
  - tools/discern/container/modules/Microsoft.PowerShell.Management/Microsoft.PowerShell.Management.psd1
  - tools/discern/container/sitecustomize.py
  - tools/discern/container/probe.py
  - tools/discern/container/probe.ps1
  - tools/discern/company.cjs
  - tools/discern/tests/company.test.cjs
  - tools/discern/container-check.cjs
  - tools/discern/container/probe.cjs
  - tools/discern/room.cjs
  - tools/discern/tests/room.test.cjs
  - tools/discern/container/Items.cs
  - tools/discern/tests/items.test.cjs
  - tools/discern/tests/items-cases.cjs
  - private/bench-repair/table.cjs
created: 2026-12-30
---
# Repair the faults the trial found in the benchmark

## Goal

Can the benchmark run overnight without its own faults changing the result?

Adopt if: In a check without a model a session can delete its own files and use a Python temporary folder on all three sides and still cannot reach any private path. Refusals by finish are counted. Pip is listed apart from lookups. The report faults are corrected. A fresh checker agrees.

## Plan

1. Read docs/harness-investigation/build/trial-run.md first. Change only tools/discern and its tests. 2. Sessions could not delete their own files: 14 of 15 Remove-Item calls were refused on all three sides. It costs our builds more, because finish refused the candidate over a leftover draft. Reproduce it with a scripted session and no model. Find the cause in the container's permissions. The run's container has modify rights, so look at the delete right on the parent folder. 3. A Python temporary folder can be made but not written in. Find the cause and fix it without widening what a session can reach. 4. Repeat the isolation check from workers-ready.md on all three sides afterwards: private paths blocked, writes only in the run folder, nothing left on C:/tmp. 5. Count refusals by finish. List pip apart from real lookups. Correct the two report faults. Explain or state the 80,080 token gap. 6. Run every timed session with the same number of others beside it. 7. Choose tasks with room to differ from earlier grades, never from the trial's own result. 8. Have a fresh checker repeat 2 to 4. No model calls.

## Files

- docs/harness-investigation/build/bench-repair.md (+152 -0, 152 lines)
- tools/discern/README.md (+22 -6, 175 lines)
- tools/discern/coding.cjs (+7 -5, 200 lines)
- tools/discern/company.cjs (+45 -0, 45 lines)
- tools/discern/container-check.cjs (+66 -0, 66 lines)
- tools/discern/container.cjs (+37 -0, 37 lines)
- tools/discern/container/Items.cs (+131 -0, 131 lines)
- tools/discern/container/modules/Microsoft.PowerShell.Management/Microsoft.PowerShell.Management.psd1 (+23 -0, 23 lines)
- tools/discern/container/probe.cjs (+37 -0, 37 lines)
- tools/discern/container/probe.ps1 (+30 -0, 30 lines)
- tools/discern/container/probe.py (+79 -0, 79 lines)
- tools/discern/container/sitecustomize.py (+23 -0, 23 lines)
- tools/discern/meter.cjs (+6 -1, 192 lines)
- tools/discern/plan.cjs (+23 -8, 211 lines)
- tools/discern/room.cjs (+49 -0, 49 lines)
- tools/discern/run.cjs (+27 -10, 204 lines)
- tools/discern/tasks.json (+6 -0, 32 lines)
- tools/discern/tests/company.test.cjs (+53 -0, 53 lines)
- tools/discern/tests/container.test.cjs (+38 -0, 38 lines)
- tools/discern/tests/discern.test.cjs (+47 -4, 265 lines)
- tools/discern/tests/items-cases.cjs (+75 -0, 75 lines)
- tools/discern/tests/items.test.cjs (+49 -0, 49 lines)
- tools/discern/tests/room.test.cjs (+27 -0, 27 lines)
- tools/discern/worker.cjs (+20 -11, 468 lines)

## Checked

- `independent check of the final repair -> no escape in 3463 PowerShell and 984 Python attempts per side; 154 discern tests passed; run.cjs check stock 90e0bd3 239d162 exit 0`
- verdict: adopted (adopt if: In a check without a model a session can delete its own files and use a Python temporary folder on all three sides and still cannot reach any private path. Refusals by finish are counted. Pip is listed apart from lookups. The report faults are corrected. A fresh checker agrees.); result docs/harness-investigation/build/bench-repair.md sha256 276bb073970b; row in task_list/results.jsonl. Commit docs/harness-investigation/build/bench-repair.md with the work: an item that needs this result starts once it is committed
- cost: 75 min from begin to finish; Claude tokens priced as 16,088,489 input tokens (input ×1: 660; cache write ×1.25: 4,023,886, ×2: 0; cache read ×0.1: 76,818,719; output ×5: 675,220); 1 session
- tests the diff adds: tools/discern/tests/company.test.cjs::company is measured over the whole of each session, tools/discern/tests/company.test.cjs::one at a time, every session has equal company, tools/discern/tests/company.test.cjs::a session from an old log is still timed, and one from a narrower run is not, tools/discern/tests/company.test.cjs::a campaign saves the company of each session, and why the last command ended, tools/discern/tests/container.test.cjs::the container check reports each kind of fault, tools/discern/tests/discern.test.cjs::long takes a named list of tasks, held-back ones included, and says when one is missing, tools/discern/tests/discern.test.cjs::each refusal by finish is counted once, and a close, its help or a printed refusal is not, tools/discern/tests/discern.test.cjs::minutes come only from tasks whose sessions all had equal company, and 4 more
- new duplicate blocks: 0
- complexity share (functions over 10): 0.45 (was 0.51); not checked (.cs, .ps1)
- dead code on added lines: not checked (vulture not installed; knip not installed); not checked (.cs, .ps1)
- prose patterns: 1 in 2384 words: bold-labels "4 items"
- repo structure, begin → now: code files 293 → 307; lines 40,780 → 41,782; median length 99 → 96; 90th percentile length 280 → 265; over 400 lines 18; over 800 lines 1; deepest folder level 4; lines in repeated 6-line blocks 900 → 930; internal imports 448 → 462; import cycles 1; largest harness/scripts/lib/install-lifecycle.js (1,209 lines); fullest folder harness/task-system/tests (59 code files); most imported harness/task-system/tests/queue-fixture.js (by 40 files)
- repo repetition counts matching lines across the checkout. The duplicate check needs 6 meaningful added lines in one run.
- also changed, not this task's: 6 files (not judged)

## Left over

A first session with the real client has not run. cmd del and dir stay refused. pip packages built from source fail on every side. The runner records how many sessions ran beside each one and does not force it.
