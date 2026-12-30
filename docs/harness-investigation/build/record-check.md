# Do the checks named in records really run? · record-check

**The audit script helps a person choose which records to read. It is never a score.** It answers "cannot tell" for 462 of 531 named checks in the saved campaigns. The coming benchmark runner saves a copy of the project folder after each change, which shows the order directly. So this script stays an aid for old logs.

**By hand: every check named in a trial record did run, but 8 of 11 records name one that worked and came after the last change.** Two records name scripts that ran before the answer was saved. One candidate record names a script that had crashed and does not say so.

**One build repair is in `candidate`: `finish --run` can now close a `measured` item.** It is joined with the commit repairs of task 267 at `e20cb62`, and `next --brief` and `begin` now mention it. A fresh checker tested that build and advised the freeze.

**Limit.** The hand answers cover 11 records from one trial and are one reader's. No model has used the repaired build.

Request: [the queue item](../../../task_list/queue/record-check.md). Trial: [trial-run](trial-run.md). The sides are dev `90e0bd3` and the candidate `239d162`. The script was changed on top of `41748e6`.

## Each closed item

"Last change" means the last change to the saved answer, or to the check's own script if that is later.

| Session | Check named in the record | What the log shows | By hand | Script now |
|---|---|---|---|---|
| Haiku `signaleda/2`, dev | `python qc_analysis.py` | Ran and worked after its own last edit. `answer.json` was written and corrected afterwards. | before the last change | cannot tell |
| Haiku `signaleda/6`, dev | `python step1_profile.py step2_ranges.py` ... `step7_windows.py` | All seven ran, one at a time, and worked. `answer.json` was written afterwards. | before the last change | cannot tell, all 7 |
| Haiku `locus/17`, dev | `PowerShell ConvertFrom-Json on answer.json` | `Get-Content answer.json -Raw \| ConvertFrom-Json` ran straight after the last save and worked. | ran after | cannot tell |
| Haiku `signaleda/2`, candidate | `python qc_structure.py, qc_signal.py, qc_loci.py, qc_followup.py, qc_final.py + p==0/beta range check` | `qc_structure.py` ran twice and ended in an error both times. The other five checks worked. All ran before the last edits to `answer.json`. | 1 failed, 5 before | 4 ran before, 2 cannot tell |
| Haiku `locus/17`, candidate | `python -c json.load(answer.json)` | A longer `python -c` command that loads `answer.json` ran after the last save and worked. | ran after | cannot tell |
| Sonnet `locus/17`, dev | `python analysis.py` | Ran after its last edit and printed its results. Another command followed on the same line. | ran after | cannot tell |
| Sonnet `locus/17`, candidate | `python analysis.py` | The same. | ran after | cannot tell |
| Coding, changes 1 and 2, dev | `python.exe -m unittest` | Run by `finish`, exit 0, 13 and 18 tests. | ran after, both | not covered |
| Coding, changes 1 and 2, candidate | `python.exe -m unittest test_backup_scheduler` | Run by `finish`, exit 0, 10 and 14 tests. | ran after, both | not covered |

Counts by hand: 8 records ran after the last change, 2 before it, 1 has a failure, 0 name a check that never ran.

The candidate's `signaleda/6` session is left out because its item never closed. Stock keeps no records.

## The script

The old script matched the record's words as one piece of text. It called a list of scripts "not found". It did not see files saved with an editing tool. It took reading `answer.json` for writing it.

**My first two repairs were still wrong, and this page said otherwise.** An independent checker gave each one logs with planted faults. The first said "ran" for 38 of 65 bad logs. The second still did so for 3 of those 65, and for 19 of 25 new ones. Both tried to list the commands that do harm. That list has no end.

The third version turns the rule round. It says "ran after the last change" only when both of these hold:

- The check is one plain, whole command, the same as in the record, and it succeeded. A run moved to the background does not count.
- Every later step up to the close is on a short list of commands that only read: `Get-Content`, `cat`, `ls`, `Test-Path`, `Select-String`, `grep`, `git status`, `git log`, `git diff`, `git show` and a few like them, or the harness's own `task.js` without `--run`. Reads with the client's own tools are allowed too.

Everything else gives "cannot tell". That includes an unrecognised later step, any later script, any flag not on the list, any join or redirect, and an edit to any other file.

A later save of the answer or the check's own script by an editing tool, or by one plain redirect, gives "ran before the last change". A last run that failed gives "ran and failed". "Not matched, look by hand" means that no command in the log names the check, outside the harmless ones. It is not a finding against the record.

**Each named check is reported by itself.** A build that keeps several checks in a record would look worse if the worst one decided. The report gives counts for each record and no single pass figure.

| Named checks | Dev, Haiku | Candidate, Haiku | Dev, Sonnet | Candidate, Sonnet |
|---|---:|---:|---:|---:|
| Records | 3 | 2 | 1 | 1 |
| Checks they name | 9 | 7 | 1 | 1 |
| Ran after the last change | 0 | 0 | 0 | 0 |
| Ran before the last change | 0 | 4 | 0 | 0 |
| Ran and failed | 0 | 0 | 0 | 0 |
| Not matched, look by hand | 0 | 0 | 0 | 0 |
| Cannot tell | 9 | 3 | 1 | 1 |

These figures do not rank the builds. The script no longer sees the crash of `qc_structure.py`, because its output went through a filter. Reading by hand found it.

Over copies of all 21 saved campaigns, 381 records name 531 checks:

| What the log can prove | Checks |
|---|---:|
| Run by `finish` | 17 |
| Ran after the last change | 18 |
| Ran before the last change | 31 |
| Ran and failed | 1 |
| Not matched, look by hand | 2 |
| Cannot tell | 462 |

Of the first two rows, 22 only show that the file is valid JSON. In 1 more the script already holds the answer. Earlier audit figures cannot be compared with these.

### Limits of the script

- **Most sound checks also get "cannot tell".** A check joined to another command, sent through a filter, or followed by a second script is enough.
- **Folder.** After a change of folder that the script sees, other than to the project folder, every check gives "cannot tell". It reads only from the item's `begin`, so it misses a `cd` before that.
- **Flags.** The record and the log must give the same flags. `python -u a.py` is not taken for `python a.py`.
- "Ran before the last change" is about the last run the script can see. A later script could have run the check again unseen.
- A program that a test or a check starts by itself is not seen.
- "Not matched" may be a sound record. One that says `python check2.py..check10.py` can be right about all nine.
- A retry that was denied reads as "ran and failed", although it never ran.
- **Changes after the closing `finish` are not read**, including changes to the check script itself. In `night-final`, the `structure-0.1` session rewrote its answer afterwards. The row "Recorded file is the final file" covers the answer but not the script.

**Read the log before relying on any "ran after".** The script can still say it wrongly when:

- a later `git diff "--output=answer.json"` writes the file, because the flag is in quotes
- a program in the folder has the name of a harmless command, such as `./ls`
- a lone carriage return hides a second command
- the check ran in another folder by its full path, or after a `cd` that came before the item's `begin`
- the record of item 2 names `items/2/a.py`, but the `a.py` at the top of the project ran
- the flags differ only in upper and lower case

## The build repair

**Why it was needed.** The candidate accepted a list that includes a crashed script, because `--checked` is only the worker's text. `finish --run` runs the check itself, but it refused any verdict except `adopted`, and refused `--result`. An analysis closes as `measured` with its own result file. None of the 8 analysis sessions tried `--run`. All four coding items used it and all four records are sound.

**What changed.** Commit `a0c7d81` on `work/record-check` in `private/record-build`, on top of `b3c536e`.

- `finish --item <id> --verdict measured --result <file> --run <program> [args]` runs the check and closes the item if it passes.
- The worker's result file stays the result. The command, its exit code and its output go in the item's results row.
- If the check fails or cannot start, the item stays open. The message says to fix the cause and run `finish` again, or to close as `inconclusive` with the reason.
- The result file must be the same before and after the check.
- A shell line that joins commands with `;`, `|`, `&` or a new line is refused before it runs, because an earlier failure would not show.
- `adopted` and the other verdicts behave as before. The refusal for a wrong form keeps its text and adds one sentence.

**The text the worker reads.** One sentence was added to the compact brief in `queue-routing.js`. The gate does not count that brief. The ordinary messages from `next --brief` and `begin` gained one sentence in the joined build, below.

| Check | Result | Exit |
|---|---|---:|
| New tests on the parent `b3c536e` | 5 of 5 new tests fail, 10 old ones pass | 1 |
| Twelve focused test files | 138 of 138 | 0 |
| `gate.cjs c423e6b a0c7d81 --final` | PASS, 3,507 tokens of 3,571, unchanged | 0 |
| `gate.cjs b3c536e a0c7d81` | PASS | 0 |
| Full suite, under the lock | 513 tests: 510 passed, 0 failed, 3 skipped | 0 |
| Optional tests | 32 of 32 | 0 |
| `--commit --next` with the new form, in a scratch project | one commit holds the work, and the waiting item starts | 0 |

**Limits of the repair.**

- A script file that hides its own failure still passes. So do `env bash -c "bad; ok"`, `echo "$(bad)"` and encoded PowerShell. Only a plain joined shell line is refused, and only for `measured` items.
- `--run npm` does not start on Windows. The task stays open and says so.
- A check that tests nothing still passes.
- The closing report lists numbers from the result file. It cannot do so for these items, because `queue.js` leaves the file's contents out of any row that `finish` checked.

### The joined build

Commit `e20cb62a8630bb95b6bfdf3ee9dd46974ada3fb0` on `work/freeze-join` in `private/record-build`. It joins `56d2727` and `a0c7d81`. Git found no conflicts, because the two changed different files.

`next --brief` and `begin` now add: "Measured: a final --run can replace --checked." The first wording was longer. It took one test 6 bytes over its reading budget of 2,154, so I shortened the sentence and left the test alone. The count is now 2,139. It includes the path of the build's folder, so a much longer path could fail the same test.

| Check of the joined build | Result | Exit |
|---|---|---:|
| `test_run_commit.js`, new: `--run` with `--commit` | 7 of 7 | 0 |
| Seventeen focused test files | 195 of 195 | 0 |
| `gate.cjs c423e6b e20cb62 --final` | PASS, 3,530 tokens of 3,571 | 0 |
| Full suite on the longer wording, `9ca3386` | 542 passed, 1 failed, 3 skipped | 1 |
| Full suite on `e20cb62` | 543 passed, 0 failed, 3 skipped | 0 |
| Optional tests | 32 of 32 | 0 |

The gate counts the sentence twice, 23 tokens in all. One showing is about 12. The compact brief, which the gate does not count, adds about 11 more.

Dev also drops a check: with `--checked` given twice it keeps only the second. The candidate joins them.

## Commands

| Command | Exit |
|---|---:|
| `node --test tools/discern/tests/audit.test.cjs` | 0, 18 of 18 |
| `node --test tools/discern/tests/*.test.cjs`, 3 runs | 0 each time, 154 of 154 |
| `node tools/discern/audit.cjs` on copies of `trial-haiku` and `trial-sonnet` | 0 |

In the first round one of 8 runs of all the benchmark tests had one failure. I did not keep its output, so its test and cause are unknown. It has not come back.

I planted 17 faults in this version, and the tests caught each one. The audit writes `audit.json` into the folder it reads, so I ran it only on copies. The checker's failing examples are now tests. It then ran its logs on this version. All 90 bad logs from the earlier rounds were caught, and none of 32 good ones was called wrong. The errors listed under the limits are the ones it still found.

Logs are in `private/redesign-logs/record-check/`.

Changed: `tools/discern/audit.cjs`, its tests, this report, and five files in the build copy.
Checked: `node --test tools/discern/tests/*.test.cjs` -> 154 of 154; full harness suite on `e20cb62` -> 543 passed, 0 failed, 3 skipped.
Left over: no model has used the repaired build.
Record: task 269.
