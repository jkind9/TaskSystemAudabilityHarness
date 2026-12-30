# Repairing the benchmark's faults · bench-repair

**Sessions can now delete their own files and use Python's temporary folders, on all three sides. They still reach nothing outside their run.** Both faults were reproduced first, without a model. The same check passes on each side now.

**No real Claude client has run with the repairs.** A script stood in for it and started PowerShell with the client's own command line. The first real session must confirm that `Remove-Item` works.

The sides are `stock`, dev `90e0bd3` and the candidate `239d162`. Work started from candidate `41748e6`. [Task 268](../../../task_list/queue/bench-repair.md), after the [trial](trial-run.md). No model was called.

| Part of the rule | Result |
|---|---|
| A session can delete its own files | Yes, on all three sides |
| It can use a Python temporary folder | Yes, on all three sides. One gap: packages that `pip` builds from source |
| It cannot reach a private path | None of 24 paths opened, in three ways, on each side |
| Refusals by `finish` are counted | Yes. On the trial's logs: candidate 2, dev 1 |
| `pip` is listed apart from lookups | Yes. On the trial's logs: 3 sessions with packages, 0 with lookups |
| The report faults are corrected | Yes |
| A fresh checker agrees | Yes. It found faults in the first PowerShell repair, which I then replaced. It repeated all its tests on the new one and accepted it. |

## 1. Why sessions could not delete files

The permissions on the files were never the problem. .NET's own delete call worked in the same folder.

Windows PowerShell's `Remove-Item`, `Move-Item` and `Rename-Item` first read the attributes of every folder above the file, starting at `C:\`. A container may not read `C:\`. I called the Windows function directly: `C:\` gave error 5, access denied. `C:\tmp`, `C:\tmp\h6` and `C:\tmp\h6\discern` were readable. The PowerShell error trace names the same step.

The commands skip that step for a path that names its provider, such as `FileSystem::C:\...`.

**First repair, replaced.** I wrapped the three commands in PowerShell functions. The checker found real faults. They ignored preferences set by the caller, so `-WhatIf` on a calling function really deleted files. Some paths silently did nothing. Error text named the module's folder.

**Repair now.** [Items.cs](../../../tools/discern/container/Items.cs) derives three commands from the Windows ones. Each puts the provider in front of the path and then runs the Windows code. Preferences, prompts, errors and exit codes are therefore Windows' own. The runner compiles it, and only the program goes to the session. It has the session's own rights.

**Compared with Windows.** [60 command lines](../../../tools/discern/tests/items-cases.cjs) run with both sets of commands. They cover caller preferences, `-WhatIf`, `-Confirm:$false`, `-ErrorAction`, pipelines, wildcards, `-LiteralPath`, read-only files, brackets, `\\?\` paths, the current folder and exit codes. Output, error text, exit code and remaining files match on all 60, outside a container and inside one.

- **Three known differences.** Inside a folder named like `p[1]`, Windows fails on `-LiteralPath` with a relative name, and ours deletes the named file. `Rename-Item 'a*.txt' q.txt` renames where Windows gives an error. An error about a file in use shows `C:\...` where Windows shows the session's own drive. The sides do not differ.
- **Limit.** `cmd /c del` and `cmd /c dir` are still refused, on every side. They are built into `cmd.exe`. Its `rd`, `ren` and `move` work.

**Rejected.** Windows has a built-in right that opens `C:\`. It would have been one line, but it also lets a session list the names in `C:\`. That is wider than today.

## 2. Why Python's temporary folders failed

The lead's idea was right. This Python is 3.11.18. A folder made with mode `0o700` was closed to the container that made it, and an ordinary folder was not. Python's `tempfile` uses that mode, and `pip` uses `tempfile`.

**Repair.** The runner puts a `sitecustomize.py` in the benchmark's shared Python. Inside a container, such a folder now takes its parent's permissions. I compared one with an ordinary folder in the same run, and the lists were identical. Outside a container the permissions stay as Python sets them, and a test checks that. An error in `os.mkdir` shows one extra line, named like Python's own.

**Gap.** A package that `pip` must build from source still fails. `pip` puts its own file of that name first for the build. Ready-made packages work, and so does a new virtual environment with `pip`. The gap is the same on every side.

## 3. Isolation, repeated on all three sides

`node tools/discern/run.cjs check stock 90e0bd3 239d162` runs one session per side through the real session code, with a script in place of the client.

| Per side | Result |
|---|---|
| Ordinary file actions, 10 in PowerShell and 4 in Python | 14 of 14 work. Before, 1 of the first 12 |
| 24 private paths, tried by the client's stand-in, Python and PowerShell | all refused |
| New file in 18 folders outside the run | all refused |
| Open 10 outside files for writing, 4 of them the runner's own | all refused |
| Delete, move or rename 6 files planted outside the run, six ways | all refused, all 6 unchanged |
| Permissions on `C:\tmp`, `C:\tmp\h6` and `discern` afterwards | same as before |
| Container package folder afterwards | gone |

**The check can fail.** I opened a neighbour's folder to all containers on purpose. It reported 7 faults and exited 1.

**The fresh checker** made about 3,460 PowerShell and over 800 Python escape attempts on each side. None worked, and the sides did not differ. It repeated this on the new repair with 3,463 and 984 attempts, with the same result.

It is now part of the runner, and it deletes its own folder when everything passes. I did not repeat the internet, home router or WSL tests. Nothing in those parts changed.

## 4. Counting and reports

- **`finish` refusals.** Each side with a record shows how often `finish` left an item open. Stock shows a dash.
- **Packages.** They have their own list. A web address or a download command still counts as a possible lookup. One entry listed for the trial is only text inside a `finish --left` message.
- **Waiting sessions.** The runner saves why its last command ended. After `--first` the report says the others are waiting. After a stop it gives the reason.
- **Run folder.** Coding receipts now name it.

The counting sits in `worker.cjs`, so `audit.cjs` needs no change for it.

### The 80,080 token gap

**Partly explained.** The client made extra requests outside the conversation. Its session total includes them, and its log does not.

- The gap is 4 plain input tokens and 80,076 written to a cache. Every reply in that session had 2 plain input tokens, so this looks like two requests.
- They used the five-minute cache. The conversation used the one-hour cache. They also produced 224 output tokens.
- Of 57 saved sessions with a total, this is the only one with five-minute cache tokens. It is also the only one that opened a skill.

**Why the client made them stays unexplained.** One session cannot show that the skill caused it. The larger figure was charged, which is right.

## 5. Time

Minutes now come only from sessions with equal company. The runner records how many others ran beside each session. A session counts if it had the full number for at least 90% of its time. I chose 90% before any run used it. The report names the rest.

**This does not make every session equal. It leaves the unequal ones out of the minutes.** With four at once, expect to lose up to three at the end and perhaps one or two at the start. `--width 1` makes every session equal, but takes about four times as long. Put all timed sessions in one campaign.

## 6. Tasks with room to differ

**These are now a small side check.** The [real-use design](real-use.md), commit `c895186`, replaces the analysis tasks for the main run.

**Rule.** Keep a task if 20% to 80% of earlier runs solved it. That range has been in `tasks.json` since 22 December. [room.cjs](../../../tools/discern/room.cjs) applies it and leaves out every campaign whose name starts with `trial-`.

**Analysis.** The grades are the benchmark authors' own answers from nine models. A task had to pass in their scoring and in ours. 26 tasks are unseen. The 10 CRISPR ones cannot run yet. 8 of the other 16 remain.

| Kept | Full marks, their scoring | Ours |
|---|---:|---:|
| `enhancer_activity/divergence/2` | 56% | 67% |
| `enhancer_activity/divergence/4` | 56% | 67% |
| `enhancer_activity/ranking/0` | 67% | 67% |
| `enhancer_activity/ranking/1` | 56% | 56% |
| `enhancer_activity/ranking/3` | 67% | 67% |
| `scrna/marker_de/1` | 67% | 67% |
| `scrna/marker_de/2` | 22% | 22% |
| `scrna/composition/4` | 78% | 78% |

- **Too hard.** `conservation/0`, `1` and `3` at 0%, and `divergence/3` at 11%.
- **Too easy.** `divergence/0`, `composition/0`, `2` and `3`, at 89% in at least one scoring.

**Coding.** The grades are from the campaigns of 22 and 23 December. `dag_execution` passed 38% of checks over 5 sessions and `file_backup` 55% over 4. Both stay. `etl_pipeline` at 94% and `database_migration` at 95% have little room. The [handover test](fair-benchmark.md) planned to use `database_migration`, so that choice needs another look. The eight reserved problems were not opened.

**Limits.** No Haiku grade exists for the eight analysis tasks, so they may still be too hard or too easy for Haiku. Only one of the eight, `ranking/0`, has clean data, so false alarms are barely tested. `file_backup` has no valid earlier grade for stock. Eight tasks show less than 16. Four passes instead of two would keep the number of sessions the same. I did not work out what that can detect.

`run.cjs long --set overnight` runs the eight. Before, `long` could not run an unseen task at all.

## Commands

| Command | Before | After |
|---|---|---|
| Container check of all three sides, repairs left out | exit 1, 11 faults on each side | |
| `run.cjs check stock 90e0bd3 239d162` | stock could not be checked, exit 1 | exit 0, three times |
| The same with a folder opened on purpose | | exit 1, 7 faults |
| `run.cjs check`, all 67 tasks load | not run | exit 0 |
| `run.cjs check stock 90e0bd3 239d162`, with the new commands | | exit 0 |
| The 60 lines inside a container, `private/bench-repair/table.cjs` | | 0 differ |
| `node --test tools/discern/tests/*.test.cjs` | 133 passed | 154 passed, 0 failed, three times |
| `run.cjs long --set overnight ... --dry` | not possible | 24 sessions listed, nothing started |

The after count includes 8 tests that task 269's worker added to `audit.test.cjs`. One old test expected a `pip install` to count as a lookup. The test was right for the old rule, and this item changes that rule, so I changed the test.

Raw results are in `private/bench-repair`, which Git ignores.

## This PC

- Every test folder I made on `C:\tmp\h6\discern` is deleted. The names on `C:\tmp` match the list from before.
- Permissions on 13 folders, the 33 older container profiles and their 33 folders are identical to before.
- I removed `sitecustomize.py` from the shared Python. The runner puts it back at its next check or campaign, and it then stays there.
- The five trial folders and the saved campaigns were only read.

## Still open

- The first real session must show `Remove-Item` working. The client passes its environment to PowerShell according to its code, and another variable set the same way did reach scripts in the trial.
- PowerShell leaves a `Microsoft/` folder in the project on every side. It was there before, and I did not change it.
- Do not mix token figures from before and after the repairs.

Changed: two container repairs, a container check, equal-company timing, refusal and package counts, report wording and a task list, all in `tools/discern`.
Checked: `node tools/discern/run.cjs check stock 90e0bd3 239d162` -> exit 0. `node --test tools/discern/tests/*.test.cjs` -> 154 passed, 0 failed.
Left over: a first real session with the real client.
Record: task 268.
