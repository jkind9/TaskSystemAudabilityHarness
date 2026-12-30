# Refuse a second claim on a file already claimed · exclusive-claims

**In every case tested here, two sessions can no longer both claim the same file in the repaired build.** `begin` and `files add` now refuse a path that another session's open task lists. The refusal names the task that holds it, and no record opens.

**This stops double claims between sessions only.** Helpers that share one session id still get a note instead of a refusal. A session can also still write without claiming, as described under Limits.

| Second claim on a held file | Before | After |
|---|---:|---:|
| Installed dev | 6 of 6 allowed | 6 of 6 allowed (unchanged) |
| Isolated build | 6 of 6 allowed | 6 of 6 refused |

In each refused case the first writer kept the file, the queue item stayed queued and the write hook refused the second session. Takeover by a third session and release after `finish` still worked in all 12 runs.

## What changed

- The check and the record write happen under one lock. The write hook adds new files under the same lock.
- These count as the same file: other slashes, other letter case, `./`, `..`, a full path, overlapping globs, and a folder against a file inside it.
- A file Git sees as renamed since the holder's `begin` stays with the holder. It does not matter whether the rename is staged, committed or neither.
- A session may list its own file again.
- `--share <task>` on `begin` or `files add` is new. No sharing option existed. It records `shared_with: task 00, a.py (owner agreed)` in the new record. It covers only the tasks it names. `--owner-confirmed` keeps its old meaning.
- The write hook's message now names `--share` and every task that holds the file. What the hook allows did not change.
- The write hook adds a new file to the open task by itself. If another session holds that path, the write is refused with exit 2. The message names the holding task and the file is not added. A test covers this.

Three older tests expected the note or the unmarked share. The tests were wrong for the new rule, so they now expect the refusal or use `--share`.

## Faults found after the first commit

An independent checker tested the first commit in its own clone. It ran 90 rounds of races and always found one holder. It also found the first three faults below. The `ci-suite` worker found the fourth.

| Fault | Now |
|---|---|
| A session and a caller without a session id could both hold a file. The same happened when a record had lost its `session:` line. | Refused. For claims, two tasks belong to one session only when both ids are equal, including both empty. The refusal offers `adopt` or `--share`. |
| `../<repository folder>/src/a.js` was not seen as `src/a.js`. | Refused. Every listed path is resolved against the repository first. |
| After a claim was killed midway, the next one failed with a stack trace. | It says that another claim may have stopped midway and to wait 30 seconds. The timing is unchanged. |
| A claim typed as a full path did not stop another session's write. `./a.py` and `src/../a.py` had the same fault. | The write is refused. The record now keeps the path from the repository's top folder, as the hook reads it. A `../` path typed in a subfolder is resolved from there. |

The third commit fixes the first three and the fourth commit fixes the last. I repeated the path, lock and write faults by hand before fixing them. The missing id fault needs a queue item, so a new test repeated it on the second commit. `finish` lists the changed file correctly for each way of typing the path. A path outside the repository is still stored as typed.

`owns()` is unchanged. One rule in `begin` changed. An agreed share with a task that names no session is no longer stopped by "finish it first".

## Faults found by the second check

An independent check of the fourth commit confirmed the fixes above and found four more faults. The fifth commit fixes them. The sixth adds one test.

| Fault | Now |
|---|---|
| `adopt` made no file check. After one of two tasks on `a.py` was adopted, both sessions could write the file. | `adopt` checks for conflicts under the claims lock before anything moves. It names the task that still holds the file. |
| A claim on the folder `src` did not stop another session's write to `src/a.js`. | The hook refuses the write. It uses the same rule as the claim check. |
| The hook printed `my file.js` without quotes, so its command added two paths. | It quotes any path with a space or a character the shell could change. |
| Under a race, a losing `begin` printed a raw `EPERM` stack trace. | It gives the plain message for a stopped claim. A long wait for another command no longer uses up the 50 tries allowed for `EPERM`. |

**Taking over several tasks.** `adopt` now takes more than one id, for example `task.js adopt 00 01`. They move under one lock, or none does. The refusal prints the full command. I chose this over `--share` alone, because `--share` would record that both sessions may edit when the old one has ended. It would also leave two holders between the two calls. `--share` works on `adopt` too, for a file that a third session still shares.

**Hook time.** The hook ran 20 times on each version, alternating, with four open tasks of five files each. The median was 296 ms before and 302 ms after.

## After joining the three repairs

The lead joined this work with `ci-suite` and `validate-settings` at `798f31e`. A table test there found that names for one file did not match each other through a junction or a Windows short name. The joined commit fixes that. It also closes the last points from the check of `a6751d3`.

| Two sessions, each naming one file its own way | On the join | Joined commit |
|---|---|---|
| B claims, all 32 pairs of names with the project opened by its real path | 12 refused | 32 refused |
| B claims, the same 32 pairs opened by a junction | 12 refused | 32 refused |
| B writes, the same 64 pairs | 40 refused | 64 refused |
| A claims by one name, B by another, then both write (6 mixes) | B could write and A was refused in 3 | B refused and A allowed in all 6 |

The names are a relative path, the junction, the real path and the short name. A claims a file or its folder.

- Every typed path now goes through `repository-file.js`. That file has one step that finds the real path. The older text step and a second resolver are gone. This covers `begin`, `begin --from`, `files add` and `finish --next --files`.
- For a glob, the part before the first wildcard is resolved.
- It reads the disk only, so it also works where Git cannot start.
- Older records that hold an absolute path are compared by the file they name.
- A path outside the repository stays as typed. One such path no longer switches off rename detection for the rest of the claim.
- `adopt` moves every task or none. If a step fails, the records and queue items go back and it says nothing was changed.
- When two sessions adopt one task at the same moment, the second is refused and told who took it.
- A session's own folder claim now covers the files inside it. Sessions that agreed to share a folder can both write there.

## Last two faults

An independent check of the joined commit refused all 1,152 claims and all 864 writes it tried by other names. Failed takeovers, sharing, races and false refusals also passed. It found two more faults. Commit `211bd27` fixes both.

| Fault | Now |
|---|---|
| Git Bash converts only the first path of a list. The second stayed as `/c/...` and protected nothing. A shell write to such a path also got through. | On Windows `/c/x` is read as `C:/x`, in a claim and in a shell write. A folder named `c` inside the repository is not affected. Other systems keep `/c/x` as it is. |
| After a claim on the folder `src`, `finish --commit` left the changed code out of the commit. | `finish` uses the claim check's rule for the files it lists, skips and commits. The same change stops a record listing another session's work in a folder that session claimed. |

## What `finish` commits

The check of `211bd27` found that `finish --commit` could commit another session's work. A review of the rules found a fault in the refusal text. Commits `c58bc69`, `6b9161a` and `682c532` fix them.

| Fault | Now |
|---|---|
| A claims the folder `src` and shares it with B, who lists `src/b.js`. A's `finish` committed B's file. | A file belongs to the task that lists it more closely. A full name beats a glob or a folder, and a deeper folder beats a higher one. `finish` leaves the file out of the record and the commit, and names it with its task. |
| Git read `app/[id].js` as a pattern, so `app/i.js` was committed too. | Git gets plain names. The command that `finish` prints for you does the same, in single quotes. |
| The refusal printed one `adopt` command for all holders. Following it could move a live session's task. | It prints one command for each session, with only that session's tasks. |

- **A file from a task that has finished without committing is left out too.** The output says so. `finish` cannot tell whose change is in the file, and leaving it out loses nothing. It also leaves out a later change of your own to such a file. Add the file to your task by name first, or commit it yourself.
- When both tasks list a file equally closely, the first to finish commits it.
- The number of files in the output now comes from the commit itself. The tests compare the output, the record and the commit.
- My first version of this passed a flag that `git check-ignore` refuses, so `finish` stopped naming ignored files. The full suite caught it. `6b9161a` fixes it.

**The same bracket mistake elsewhere.** An earlier version of this report said that `close --commit` in `checkpoint.js` had it. That was wrong. Its Git helper already passes plain names, and has since the file was first saved here. I had read only the lines that call it. A new test shows that it commits `src/[id].js` and leaves `src/i.js`. It passed without any change to the code. `evidence.js` does have the mistake, in one case listed under Limits.

**A finished record still lists unclaimed changes from outside the claim.** The build before these repairs (`2265e7a`) did the same, so I left it. They are not committed.

## The build to freeze

`8bcc907` adds the test above and joins the rules text from `work/rules-meaning` at `82ca5f0`. That branch changes only `harness/core/AGENTS.md`.

The rules and the printed refusals agree. The rules say to ask the user which session goes first, and to use `adopt` only when the user says the other session has ended. The refusal says the same for each session. Only the refusal mentions `--share`. The rules point to refusals for the next step, so nothing conflicts.

## The printed commit command

The check of `8bcc907` passed every wrong commit, takeover, race and rules case. It found one older fault. Without `--commit`, `finish` prints a command to run. That command ended in a plain `git commit`, so it also committed files another session had staged. `3b7bc3c` makes the commit name its own files.

I ran the printed command exactly as printed, in Bash and in PowerShell. It committed only the task's files and left the other session's two files staged. The files included a new one, a deleted one, and names with a space, brackets, `$` and a quote. They also included the task record that `finish` had just moved.

Two lines in `queue.js` and one in `lean.js` gave the same advice, so I changed them too. `harness/core/AGENTS.md` prints no commit command. I found no others. The older `close --commit` runs its own commit and already limits it to named files.

The check of `3b7bc3c` passed and advised the freeze. `4733928` changes one line after it. The advice about ignored files now gives `git commit` a message, because without one Git opens an editor and an unattended session hangs.

## Patterns that covered too much

A check that compared dev's own fixes with this build found one missing. `**/` matched part of a name, so `lib/**/validator.py` matched `lib/notvalidator.py`. Dev fixed that in `291c484`. This work had made it worse since `dfbcca9`. A claim on `**/*.py` covered every file, even `main.go`. Other sessions were refused files nobody had claimed.

There were two causes, both fixed in `ef6914f`.

- `**/` now stands for any number of whole folders, or none. `globMatch` has dev's own change. The claim check follows the same rule, and the tests hold the two to the same answers.
- The claim check read every plain name as a possible folder, so `main.go` could hold a `.py` file. A path that is a file on disk is now only a file. So is a new name with an extension. The write hook and `finish` always know they have a file, so they never read it as a folder.

A proposed patch came with the finding. I used its way of reading `**/`. Two parts of it would have stayed wrong. It still read a new file as a folder, so a claim on `**/*.py` would have refused a new `main.go`. It also looked for renames only at the first reading of a pattern, so it missed one inside a deeper folder.

A plain name now always counts as closer than a pattern. That removes an earlier limit, where `**/a.js` beat `a.js`.

**One fault that `ef6914f` added.** The check of that commit passed its patterns, conflicts, names, wrong commits, races and timing. It found that a new name without an extension was read only as a folder. One session could claim `bin/*` and another `bin/tool`. `finish --commit` also left out a Makefile its own task had deleted. `239d162` reads such a name as both a file and a folder, as the checker suggested. A name with an extension is still a file, and a path on disk is what the disk says.

A simpler rule for later: `begin` could write a slash after a name that is a folder at that moment, and every name without a slash would then be a file. Later checks would not need to look at the disk or guess.

**The last two independent checks.** The check of `ef6914f` found the fault above: two sessions could both claim a new file whose name has no extension. The check of `239d162` found no fault and gave the verdict "freeze". These are its counts.

| Checked on `239d162` | Result |
|---|---|
| Pattern lists | 7 of 7 passed |
| Conflicting claims | 86 of 86 passed |
| Names for one file | 576 of 576 passed |
| Claims at the same time | 20 of 20 rounds passed |
| False refusals | none in 26 pairs |

**What can wait** (from the check against dev's fixes): `2b0af1a`, because a lint test fails when the temp path contains "E6", and old Stop counters, which are never deleted. `scripts/task-plan-lint.js` has its own copy of the old pattern rule. It only gives lint advice, so I left it.

## Checks

| Check | Result |
|---|---|
| New test file at the first commit, three runs | 21 of 21 passed each time |
| Same tests on the parent | all 21 new tests failed, and so did the 3 changed ones |
| New test file at the second commit | 22 of 22 passed |
| The added test with the old hook message | failed, as it should |
| Hook tests with the new test file at the second commit | 78 of 78 passed |
| New test file at the third commit, three runs | 28 of 28 passed each time |
| The same file on the second commit | the 6 tests for those fixes failed, 22 passed |
| New test file at the fourth commit, three runs | 29 of 29 passed each time |
| The same file on the third commit | the test for that fix failed, 28 passed |
| Hook tests with it, plus the lock test, at the fourth commit | 87 of 87 passed |
| New test file at the sixth commit, three runs | 32 of 32 passed each time |
| Claim and lock tests for the second check, on the fourth commit | 6 failed, 28 passed |
| Hook tests with both, at the sixth commit | 91 of 91 passed |
| Three test files at the joined commit, three runs | 53 passed, 0 failed, 1 skipped each time |
| Name table as a test, on the join | all 7 tests failed |
| Three test files at commit `211bd27`, three runs | 56 passed, 0 failed, 1 skipped each time |
| The 3 tests for the last two faults, on the joined commit | all 3 failed |
| Tests for what `finish` commits, on `211bd27` | 5 of 6 failed. The sixth guards a rule that already held |
| Affected tests and hook tests on `682c532` | 125 passed, 0 failed, 1 skipped |
| Probe on `682c532` | build 6 of 6 refused |
| Printed command, before the fix | failed in both shells |
| 14 affected test files on `3b7bc3c` | 179 passed, 0 failed, 1 skipped |
| Pattern tests and dev's `globMatch` case, on `4733928` | 9 failed, 21 passed |
| 14 affected test files on `ef6914f` | 237 passed, 0 failed, 1 skipped |
| Pattern tests on the code of `ef6914f` | 6 failed, 15 passed |
| 14 affected test files on `239d162` | 244 passed, 0 failed, 1 skipped |
| Optional tests on `8bcc907` | 32 of 32 passed |
| Install, validate and uninstall on `8bcc907`, in a disposable home | all exit 0. Validation ran 23 checks. The home's 20 entries came back identical |
| This PC's own installed files, before and after | unchanged |
| Hook tests at commit `211bd27` | 59 of 59 passed |
| Probe at commit `211bd27` | installed dev 6 of 6 allowed, build 6 of 6 refused |
| The 3 tests for the last check, before their fixes | all 3 failed |
| Hook tests at the joined commit | 59 of 59 passed |
| Probe at the sixth commit | installed dev 6 of 6 allowed, build 6 of 6 refused |
| Four claims at once, three rounds | exactly one winner each round |
| Same rounds with the lock removed | all three failed |
| Full suite at the sixth commit | 443 tests: 441 passed, 0 failed, 2 skipped |
| Full suite at the joined commit, at the normal and a short-name TEMP | 469 tests: 466 passed, 0 failed, 3 skipped, both times |
| Full suite at commit `211bd27`, at the normal and a short-name TEMP | 472 tests: 469 passed, 0 failed, 3 skipped, both times |
| Full suite on `c58bc69`, both TEMP paths | 478 tests: 474 passed, 1 failed, 3 skipped, both times |
| Full suite on `682c532`, both TEMP paths | 479 tests: 476 passed, 0 failed, 3 skipped, both times |
| Full suite on `8bcc907`, both TEMP paths | 480 tests: 477 passed, 0 failed, 3 skipped, both times |
| Full suite on `3b7bc3c`, normal TEMP path only | 481 tests: 478 passed, 0 failed, 3 skipped |
| Full suite on `4733928`, normal TEMP path only | 481 tests: 478 passed, 0 failed, 3 skipped. A first run was stopped by my own 115 s limit, and 5 tests were cut off with exit 143 |
| Full suite on `ef6914f`, both TEMP paths | 495 tests: 492 passed, 0 failed, 3 skipped, both times |
| Full suite on `239d162`, normal TEMP path only | 502 tests: 499 passed, 0 failed, 3 skipped |
| Probe on `239d162` | installed dev 6 of 6 allowed, build 6 of 6 refused |
| Full suite on the tree merged into candidate, normal TEMP path only | 502 tests: 499 passed, 0 failed, 3 skipped |
| Step comparison with the parent | PASS, 13 of 13 behaviours before and after |
| Text to read, about tokens | 3,526 before, 3,620 after. The rules text adds 17 and the longer printed command adds 77 |
| Code lines, without tests | 18,348 before, 18,626 after, with all three repairs |

The comparison scenario never meets a refused file claim, so its text count does not include the new message. The two skipped tests are most likely the install-version pair. They need a clone that holds the v1 and v2 tags. The suite runner does not name skips.

The race test had two faults of its own before this result. One case shared a file by mistake. The first version also passed with the lock removed. It now holds the lock until every claim is waiting.

The first run of the hook tests had 2 failures out of 78, both in `test_hook_scope.js`. This session sets `ECC_TASK_FLOW=lean`, which changes the hook's behaviour. With that setting removed, as the suite runner does, all 78 passed on the same code.

## Limits

- After `git rm`, or when a session has staged its own open record, the printed command commits nothing and exits 1 (found by the checker).
- When the printed command ends in `; ... next`, a failed commit still ends with exit 0, although the error prints (found by the checker). This is older behaviour.
- A new name without an extension may be a folder, so a claim on `**/*.py` refuses a new `Makefile` at claim time. The write hook lets it be written.
- A folder with a dot in its name that does not exist is read as a file, such as a new `v2.0`, or `v1.2` after it was deleted (found by the checker). Write it with a slash at the end.
- A later edit to a file that a narrower task also lists is left out, with a message (found by the checker).
- Two sessions that agree to share the same whole folder can still commit each other's files in it. Both list those files equally closely, so the first to finish commits them. List files by name to avoid this.
- The queue page can show the wrong commit for a result file with brackets in its name. This happens only when the result has no stored Git id, as with an ignored file or an old row. `out[1].json` then shows the commit of `out1.json`.
- Helpers under one session id are not separated. The tool sees one session.
- Two terminals that both lack a session id count as one session.
- The write hook still treats a record without a session id as belonging to every session.
- A path in quotes or with a trailing dot is not matched to the plain path.
- A rename of a file that was never committed is not seen.
- Some refusals are too wide. `src/*` refuses a new folder `src/deep`, and `*` refuses a new folder `src`, until the folder exists.
- Two waiting claims might clear the same stale lock at the same moment. The checker judged this possible from the code but did not see it happen.
- After a claim is killed midway, others wait until the lock is 30 seconds old.
- A project opened through a link to one of its subfolders may get a separate board. I read this in the code and did not test it.
- A session can write a file without claiming it. The hook lets the first code file through if no other session lists it by that name. It does not check text files or writes made by programs.
- A shell command the hook cannot read can write a claimed file. The checker's examples are `cd src && echo 1 > a.js` and `sed -i`. I ran both in a scratch home, and installed dev lets them through too.
- A read-only task record can still split `adopt` (found by the checker).
- Nested repositories keep separate boards (found by the checker).
- Two `adopt` calls up to about 60 ms apart can both be told they won, because the later one takes over (found by the checker). The record has one holder.
- `finish --run` still refuses a claim on a plain folder. List files or a glob such as `src/**` for it.
- A process killed in the middle of `adopt` can leave the tasks split between two sessions. Running the same command again repairs it, after up to about 30 seconds for the stale lock. The checker saw this in 40 of 40 kills.
- If putting tasks back also fails, `adopt` stops with that error and the tasks can stay split.
- The test for links to single files was skipped here. That case is unproven.
- One added test checks a file claimed while the hook waits for the lock. The build already refused that, so the test does not fail on the earlier commit.
- `--share` records what the caller says. The tool cannot confirm that the owner agreed.
- Each Git worktree has its own board, so claims do not cross worktrees.
- A rename is missed when Git cannot start or the file changed too much for Git to match it.
- `finish --next` closes its own item first. If the next file is held, it then exits 1 with the refusal.
- `begin` is slower when other sessions have open tasks. With six open the median was 631 ms, against 165 ms before this work. The join took 621 ms. The hook took 145 ms, against 157 ms before. Each figure is from 10 runs at the joined commit.
- `finish` is slower on large changes. With 300 changed files and 80 listed paths it took 579 to 665 ms, against 465 to 501 ms at the joined commit, in four runs each.
- The probe still accepts a stale helper receipt in all 12 runs. That is a separate fault.
- Everything ran on Windows. No model was used.

## Evidence

Request: [queue item](../../../task_list/queue/exclusive-claims.md) · Task 255 · Before `2265e7a707f00e3ef6f00def769388b7495ee756` · Fix `dfbcca9cc6a1d38f5b8afbae5411209e829e5256` · Hook message `f8d83b36600d77ab11033ce1871a086f71f36ec0` · Checker's faults `ffa65e806889e2b1bb1970fc632b3b5c36782ef2` · Typed paths `f4d1a306935d2a18e2aaaf6424cd03440db0bbe0` · Second check's faults `5cfdfb587e7979951b753a0d986c1c2c49835b1e` · Lock test for `adopt` `a6751d36069739e628d2a5418f7f7e4ad976fe62` · All six on `work/exclusive-claims` · Joined commit `d67094c2bf414457fce93f0ee1c53a96345aabc4` and commit `211bd279f0116d1e905e1fbf2432349ec84ed2b9`, then `c58bc699641c817b6452b247a1ff34a4a4919810`, `6b9161a15cef2c511900bc92ad20755507aff414` `682c532f81b5f5178c645a744ab28cf541f5eb83`, `2053a3f`, `8bcc907d75186661e953ffeab9742723c77ba1f4` `3b7bc3cff20f68eab951699b68839051f090908e` `4733928abf11128034599391b80480e38f565bbe` `ef6914f6157a064499b9f97d25575788ebaff2e7` and `239d16279e6b8e74c2b09e3d023d6e0301d43753`, all on `work/join-claims` from the join `798f31e` · Installed dev at `4200ed3d791983d81c13ec3c61edd81b092b6bb8`

| Command | Exit | Log | SHA-256 of its log |
|---|---:|---|---|
| `node tools/redesign/8-conductor/delegation-rehearsal.cjs`, unchanged | 1, module not found | `probe-unchanged.log` | `efef0429cf5b1c2b42e3e6c3d2bee37a5f807a2d2a4893e0d4112260bba6e7e1` |
| the same, finding the installed copy, before the fix | 0 | `probe-before.log` | `175ff31e50aa97b85a3118990bcd2edc1d2004946d07b90883c652f3133fd1e8` |
| the same, expecting a refusal, after the fix | 0 | `probe-after.log` | `5df27e54d2809f129957367dba02af4eb493ff36cfdd56060c9d6c1ee3bd7fc7` |
| `node --test task-system/tests/test_exclusive_claims.js`, run 1 | 0 | `direct-1.log` | `76de64870f930ca353952fdeb517c7d6372246711cec25aee19081e3f9bf2fcf` |
| run 2 | 0 | `direct-2.log` | `229612a12e090bd0ce7298e9f0bce4c35b5b753d38aaa955b4b1e1c10cd824cd` |
| run 3 | 0 | `direct-3.log` | `baf3884f17d2c97e40d1be539f8527e14c8e8ba26c3cf92646e9224c4364d80c` |
| the new and the two changed test files on the parent | 1 | `parent.log` | `03c3603ebda7c69e02fafee1f59e10a82405e056e3b74ab018733c1bfa1415a6` |
| the race rounds with the lock removed | 1 | `no-lock.log` | `d33654de8d827da8e40d7bec733def9733aa49429fdd83a533e93bcce6a8f583` |
| `node tools/redesign/run-harness-tests.cjs private/redesign-build` | 0 | `suite.log` | `4e23d1d735a86fd5c0a66339b4d81cf1394075df0548e047c61de4d4e9a36913` |
| `node tools/redesign/gate/gate.cjs 2265e7a dfbcca9cc6a1d38f5b8afbae5411209e829e5256 --repo private/redesign-build` | 0 | `gate.log` | `9c66ae643ee8033a229f82839b945f7a6952caf116d0dcb1f4da274e9762a864` |
| `node tools/redesign/5-records/check.cjs private/redesign-build private/redesign-start` | 0 | `5-records.log` | `13acbe8d7f3d9b56eec0f639a13c6f55274ada292a191c29108175bc7a73b169` |
| `node tools/redesign/6-changing-queue/check.cjs private/redesign-build` | 0 | `6-changing-queue.log` | `54433feb9bfc31968a3b0eca03e2d0ce3bb4ddcfadacc51b25364b9fb0aede98` |
| `node tools/redesign/7-flows/check.cjs private/redesign-build` | 0 | `7-flows.log` | `ec902ea188398e9ca55fd6c1676979d78cf674b87a62ea980f2e90ce32315314` |
| At the second commit: `node --test task-system/tests/test_exclusive_claims.js` | 0 | `direct-final-1.log` | `d89b8d4ac51098a160406e7eda884dce1cee11db2cccc3e575f155ae73d899d4` |
| the same file with the hook from the first commit | 1 | `old-message.log` | `6128fec5b92cf72713cb7030c50279021900e2a57100d54d304aeefaeea0b097` |
| hook tests, `ECC_TASK_FLOW=lean` | 1 | `hooks-final.log` | `df26e8da610db9bb93bd1e72789eabec7e338b45a3b2c7249df58a09328a1821` |
| hook tests, that setting removed | 0 | `hooks-final-2.log` | `edeaebb95e8936bc98c6ab7e32b3d434ddfebe453d6d7bd8c9453ddd9f11ef3d` |
| the hook's own refusal of a new file | 2 | `hook-auto-add.log` | `dcfa1e60b13c53601efe7a417e42820031f7c37b040c2b9c97f2a6c087b7449d` |
| `node tools/redesign/run-harness-tests.cjs private/redesign-build` | 0 | `suite-final.log` | `53760bbe82b0780b284d37ca9a6c475a392bf80eeeec3e6ffdf0575d27722abc` |
| `node tools/redesign/gate/gate.cjs 2265e7a f8d83b36600d77ab11033ce1871a086f71f36ec0 --repo private/redesign-build` | 0 | `gate-final.log` | `b8226d095babd984213e0f9a5a5367a3d12f737d188c1b53717b64b1d510fd2f` |
| Path and lock faults repeated by hand at the second commit | see log | `repro-f8d83b3.log` | `518696f63d39ff4c68857aad38c979bb51803678b270945250f3cfbad4477401` |
| similar calls at the third commit | see log | `fixes-by-hand.log` | `1ce342975c10807f7298144e4be4c32e6fe5e1fb48ac32e5fa75fd6c7795bf10` |
| `node --test task-system/tests/test_exclusive_claims.js` on the second commit | 1 | `fixes-on-f8d83b3.log` | `0c5d7ef85650fb347c280a5546efb4b3bfcbf82218db6465a93c5168f0ee9f2a` |
| on the third commit, run 1 | 0 | `fixes-1.log` | `bd7749ccf01baa24be9d6fd8379aa30b091ef3aafa19ea32e3805086f4ae477e` |
| run 2 | 0 | `fixes-2.log` | `d25d9eb9748f547b05435bbca422a5564d83d61b3a8d5c450025a26fd8ee5ed9` |
| run 3 | 0 | `fixes-3.log` | `2cec4f9a3e00c402ca0f50c74f2077d6b4ae4c3d936135c3dea24d21aa333064` |
| hook tests | 0 | `fixes-hooks.log` | `cbe080255fb49f203d12694143ea2c390303ef5fb17be927abd4a94d4defed73` |
| `node tools/redesign/run-harness-tests.cjs private/redesign-build` | 0 | `fixes-suite.log` | `63351041a2d4c5ca69c45d8e215e643c090ba431294f7f71a2010d2e0927dc56` |
| `node tools/redesign/gate/gate.cjs 2265e7a ffa65e806889e2b1bb1970fc632b3b5c36782ef2 --repo private/redesign-build` | 0 | `fixes-gate.log` | `915708b92eb0f0b63a7e00a18a265e74707afe133ea20275c39e7a551504db8e` |
| `node tools/redesign/8-conductor/delegation-rehearsal.cjs` | 0 | `fixes-probe.log` | `66c172ced6c6e43b7583f9c7428f0c65107524610619435aab8f7713285d4dd7` |
| Hook writes against differently typed claims, at the third commit | see log | `repro-absolute.log` | `5a179aff7f9f0cc142f2637be34f1538308af7ebaf0187148dce10e647e474ca` |
| `node --test task-system/tests/test_exclusive_claims.js` on the third commit | 1 | `typed-on-ffa65e8.log` | `79d7d6209c24b8a6b1b880838026053ea61d4c1347a456efc13ce258a05e3ed4` |
| on the fourth commit, run 1 | 0 | `typed-1.log` | `da120d457cc897e7281d1dd13b55144413a7c958cfd683fe95ebf60bf08e9826` |
| run 2 | 0 | `typed-2.log` | `afbbbc3a3921aff13549704873da2acd7d4f8e8b1e6528b4d9d1b0c7caeb2ef7` |
| run 3 | 0 | `typed-3.log` | `6b5a9c296975afa943eebcaaa9b91c0c9c488917912ca5e73538509e463cc743` |
| hook tests | 0 | `typed-hooks.log` | `6202e1c8e4d906f25a4764c3ece19c881e5ba810b22dfd081c151fa7ab7a3f2c` |
| `node tools/redesign/run-harness-tests.cjs private/redesign-build` | 0 | `typed-suite.log` | `90af7111e3157857543a12c994ea1f504addb0f13f946b9bccafe5762eb5e83c` |
| `node tools/redesign/gate/gate.cjs 2265e7a f4d1a306935d2a18e2aaaf6424cd03440db0bbe0 --repo private/redesign-build` | 0 | `typed-gate.log` | `607551fff541336518d9a03af48bfb511a99e5ecca4324971c33207de45f826c` |
| `node tools/redesign/8-conductor/delegation-rehearsal.cjs` | 0 | `typed-probe.log` | `c98dc9972c3a8807d513990c802f1c4f36f8ed62202a283ac7d67b2bebcdc754` |
| Claim and lock tests for the second check, on the fourth commit | 1 | `gaps-on-f4d1a30.log` | `1384069f08bd895ec61f54c4803a4c0eb7a28c30a9dceee5a495f00ccb5f244d` |
| the test that `adopt` waits for the lock, on the fourth commit | 1 | `adopt-lock-on-f4d1a30.log` | `a6d4a05a7e34b6e0efb708fd9e401a54848620a484f89894d7e170d042387377` |
| `node --test task-system/tests/test_exclusive_claims.js` on the sixth commit, run 1 | 0 | `gaps-1.log` | `4db5bf543c3721570b57a9bbdbc1f52dfc16e315998a99f52ff5d1725cf9d535` |
| run 2 | 0 | `gaps-2.log` | `91328094be5853f61a2d1cba77297dc274ff59f7856e26fca2db20214067eb7a` |
| run 3 | 0 | `gaps-3.log` | `f785c23134555e404bd9819a032b3f079abcb91c34d57fb2aa4870321e85ee68` |
| hook tests | 0 | `gaps-hooks.log` | `98173c099198c7cd7dc140e673e4c56bd1b82ae39dd492bca637bdcc5dfb22f7` |
| `node tools/redesign/run-harness-tests.cjs private/redesign-build` | 0 | `gaps-suite.log` | `0f0cbed7109d28b8b23d8f4fa87d8e8e5fc43d51ad5ebb9eff1ce0d294758642` |
| `node tools/redesign/gate/gate.cjs 2265e7a a6751d36069739e628d2a5418f7f7e4ad976fe62 --repo private/redesign-build` | 0 | `gaps-gate.log` | `7ee9130d0e6e879ce5e14a576e5897bc4a8aa43e81b74324f551ae70381852a5` |
| `node tools/redesign/8-conductor/delegation-rehearsal.cjs` | 0 | `gaps-probe.log` | `52e65fb9fe5f9c9f0325b298a9c947960ece645ebcbcaa6e014b3b4d26e551f4` |
| hook timing, fourth commit against fifth | 0 | `hook-time.log` | `8451ccff8cd436bac2611fe912c33f33f9f88504de0c7b4fa7c7756e221c4803` |
| `git merge-tree --write-tree` with `ci-suite` at `6e80594` | 0 | `merge-tree.log` | `c6938ee2651f7e0598b9a2492912b9e88fc52def848fa0a7ea6136366c846709` |
| Name table as a test, on the join | 1 | `names-on-798f31e.log` | `bda0633c5a78732313b7ee7fae72f24ff101c68452c319b708d9748f8a48582a` |
| tests for the last check, before their fixes | 1 | `closing-before.log` | `6c24e37545bfb842fbc5c3cf08bd005ecdab88d3189dd7f9379becb9d4c666d9` |
| `node --test task-system/tests/test_{exclusive_claims,claimed_names,linked_folder}.js` on the joined commit, run 1 | 0 | `join-1.log` | `67e5fa95f190bc087cebd12577874d9ae9b3aa20f3b60af1ce092aa57b65e201` |
| run 2 | 0 | `join-2.log` | `3a30509f28ba383ca7619e699701203fa088629525d02988741364c5be530de2` |
| run 3 | 0 | `join-3.log` | `0d834e67155a0b2afee2804e81a283fc03d80c88af733a9f615b8c57c2f314a9` |
| hook tests | 0 | `join-hooks.log` | `7541f6361ab5cc284aa565a16b21d29e7b3eca585619a9bee07a18457fb04bce` |
| `node tools/redesign/run-harness-tests.cjs private/core-join` | 0 | `join-suite.log` | `5d197bda4bcd10339723132d8203238f507ade61a267270a376792da344f8948` |
| the same with TEMP set to a short name | 0 | `join-suite-short.log` | `5d197bda4bcd10339723132d8203238f507ade61a267270a376792da344f8948` |
| `node tools/redesign/gate/gate.cjs 2265e7a d67094c2bf414457fce93f0ee1c53a96345aabc4 --repo private/core-join` | 0 | `join-gate.log` | `83dedefa36e2d0b243bf6a591334ba680596d9c230029c15efc3fadf946e5e4c` |
| `claims-probe.cjs`, opened by the real path | 0 | `join-table-real.log` | `f9169b74f1f55657555a59f640dc637130c138f840bacc1d2e4bc213a2215ac7` |
| the same, opened by a junction | 0 | `join-table-link.log` | `2793eab558c7bc9e27864e6e619040b795027834a5ab44bae6984f0677570ca0` |
| `claims-probe2.cjs`, mixed names | 0 | `join-mixes.log` | `31164862cd2de72f2e82c32fe61efa862b8a7d88e8fba3bd7dcddaa9dfbaa160` |
| time for `begin` and the hook | 0 | `join-time.log` | `dd693ada3f6f455c109486e84c4d978637880019bb5b64c7eb629a7129726a3e` |
| Tests for the last two faults, on the joined commit | 1 | `shell-before.log` | `e4129e5dd70ba30c80be886684672fbd845de4f82c906800c8ac20b372487bf0` |
| `node --test task-system/tests/test_{exclusive_claims,claimed_names,linked_folder}.js` on commit `211bd27`, run 1 | 0 | `last-1.log` | `dfc6c9bf4d93db18a6751a525a0b94f217d0edff480d1c07731154b4796569d0` |
| run 2 | 0 | `last-2.log` | `4f2ac53b265b48d3786c7cde631a47a0d3344a8589ca2ef988ed9ae38e7d4f48` |
| run 3 | 0 | `last-3.log` | `2daf58fffe82a98ed678a69f1c4b111e5f3d321731f186ebaa33e446c8bc2266` |
| hook tests | 0 | `last-hooks.log` | `fd6666ddd2823b425b9d48321031fba8f1c5f9a496f43205a52e2bf503ab68f2` |
| `node tools/redesign/run-harness-tests.cjs private/core-join` | 0 | `last-suite.log` | `6a6f641a259cc46ae2e46b8cf0c4aaf0f5c484c4d4e0bab8b80ed03c75826af9` |
| the same with TEMP set to a short name | 0 | `last-suite-short.log` | `6a6f641a259cc46ae2e46b8cf0c4aaf0f5c484c4d4e0bab8b80ed03c75826af9` |
| `node tools/redesign/gate/gate.cjs 2265e7a 211bd279f0116d1e905e1fbf2432349ec84ed2b9 --repo private/core-join` | 0 | `last-gate.log` | `ac2d3a88497820a81a8518729ed66ed0d48d1c83052b4a755a205a28541fe0a4` |
| `node tools/redesign/8-conductor/delegation-rehearsal.cjs private/core-join` | 0 | `last-probe.log` | `091bac6ebe3ca0c6c7850e0930a87788c5a631d1e5a644474b89cda8ded8ff73` |
| shell writes on installed dev and commit `211bd27` | see log | `shell-limit.log` | `665e7dffa23a0a6f2b523f9dbbb8c05af97a87934e8b68b99a3c6313ebd9a2d1` |
| time for `finish` | 0 | `finish-time.log` | `57ae08684bb9321a8cea8a2db2e07189fd1799ea0eaa57a5a3e17e809bfce7cd` |
| Tests for what `finish` commits, on `211bd27` | 1 | `scope-before.log` | `eb0ed48177c343889507a869abd9b77d5b414eadcf3c2ec75cf0337888287cb5` |
| Git calls that read brackets as a pattern | see log | `git-names.log` | `dde8bad63ad712143b1b4542d10b816bf5eb9b5d384ba67ef322e30f9c80b399` |
| what a record lists for an unclaimed change, before and after | see log | `unclaimed-listed.log` | `0c0978135a4ccfa65596bb6c0dcf26d6ee20d3d5ff556e48b46decb08ddbf623` |
| suite on `c58bc69`, which found the ignored-file fault | 1 | `scope-suite.log` | `99fa69083d3635ce1508c27e0fa3e435e12c3d19f8904b05c3c00604d54d568e` |
| test for one `adopt` line per session, before the fix | 1 | `adopt-line-before.log` | `76be182e43d5d11dfc1814f4d942326dd902c920eef5a76ece064ce60ea697a2` |
| affected tests and hook tests on `682c532` | 0 | `final-affected.log` | `7f1ab74f67c0260eca00901108439b4578b5977611945821a25acfbec59b78cd` |
| `node tools/redesign/run-harness-tests.cjs private/core-join` | 0 | `final-suite.log` | `7ab87a48f91cd29fa7633c4b7c02bcee33e2b319f0060260dc0d9cfaaea09d53` |
| the same with TEMP set to a short name | 0 | `final-suite-short.log` | `7ab87a48f91cd29fa7633c4b7c02bcee33e2b319f0060260dc0d9cfaaea09d53` |
| `node tools/redesign/gate/gate.cjs 2265e7a 682c532f81b5f5178c645a744ab28cf541f5eb83 --repo private/core-join` | 0 | `final-gate.log` | `d2488c53dd45eef9d170965245912610b82df96525435c3e009beb8a02250208` |
| `node tools/redesign/8-conductor/delegation-rehearsal.cjs private/core-join` | 0 | `final-probe.log` | `aaf141178e6805aebcff9c9d2009a3cb418bbc55022bd4e9f262ef3175d696ae` |
| `close --commit` with brackets in a name, no code change | 0 | `checkpoint-names.log` | `dda27a7c2d4fee6e1e7074514c389e5cf7405bcb622d85965678a8f37bb7f941` |
| the commit shown for a bracketed result file | see log | `evidence-names.log` | `e11fb1dbf78b9b8676f079c3e75de31d1963930953f586c9b8648cab2e483168` |
| affected tests side by side on `8bcc907` | 0 | `freeze-affected.log` | `bf562f0a8b59f863f4b9452c257af4369cb328b8c1dde8b8896f005414db2381` |
| `node tools/redesign/run-harness-tests.cjs private/core-join` | 0 | `freeze-suite.log` | `26080086de98fae83d0c915e4f7b6e82b624390a62c156a01eabdbf980da6fc8` |
| the same with TEMP set to a short name | 0 | `freeze-suite-short.log` | `26080086de98fae83d0c915e4f7b6e82b624390a62c156a01eabdbf980da6fc8` |
| `node --test optional/tests/*.js` | 0 | `freeze-optional.log` | `3a13cda0a65995f4ea18becb948afc3f3f4a0523aa2e8160333a759a4c7c200a` |
| install, validate and uninstall from a clean clone in a disposable home | 0 | `freeze-life.log` | `3a68d0524084c534687ade69c86345307e27f825ffbfc1faaa5b89f5f30634a3` |
| `node tools/redesign/gate/gate.cjs 2265e7a 8bcc907d75186661e953ffeab9742723c77ba1f4 --repo private/core-join` | 0 | `freeze-gate.log` | `d1821c6175e10103a6dd1c93661c9c60c09474717c1a1dfe54f98241cc4ccdfd` |
| Printed commit command run in Bash and PowerShell, before the fix | 1 | `printed-before.log` | `c4e1a0e73b8ac4eae840f3953792231caca052b2d7af57ab25c5950af50d7b11` |
| affected tests side by side on `3b7bc3c` | 0 | `printed-affected.log` | `8e5b3aa8168284e70ed4520692afcfd52375ca155eb66033f58f6b55e2766337` |
| `node tools/redesign/run-harness-tests.cjs private/core-join` | 0 | `printed-suite.log` | `d3024d45295f5fc22aaf2093a3ae223c1cf29e603381cb80870d06863d7a948d` |
| `node tools/redesign/gate/gate.cjs 2265e7a 3b7bc3cff20f68eab951699b68839051f090908e --repo private/core-join` | 0 | `printed-gate.log` | `e3fd9af7462f5499932b7804569527b5f552147395e0f087cdf00a5ffa6f3365` |
| one printed command | see log | `printed-example.log` | `513e188a6b88b69662decae51ef6f6432bacba2b2bb4a118a62a55087ce4ba97` |
| three test files side by side on `4733928` | 0 | `message-affected.log` | `f52fe76cb34a0f6de873f344843d9d4052d0e8e8b27833da0f98d228427ae499` |
| `node tools/redesign/run-harness-tests.cjs private/core-join`, cut off by my 115 s limit | 124 | `message-suite-cut-off.log` | `82e195d183cbc1ab78e41f52183922c5b9c72ba7647eeb441fd66dc357ebf6bd` |
| the same with a 280 s limit | 0 | `message-suite.log` | `d3024d45295f5fc22aaf2093a3ae223c1cf29e603381cb80870d06863d7a948d` |
| `node tools/redesign/gate/gate.cjs 2265e7a 4733928abf11128034599391b80480e38f565bbe --repo private/core-join` | 0 | `message-gate.log` | `f6e3c648d2bff432d04aa08a0cc55b2274431dede8d2cbdd0ce9c3d4df52b554` |
| `covers.cjs`, the check's own reproduction, on `4733928` | see log | `patterns-before.log` | `9415ffeee25a5d374ac26b0406c12df979d4c55c365d5f9ae1f9c817773367d4` |
| the same on `ef6914f` | see log | `patterns-after.log` | `9c3fd12c872a141056dae49dd9e23d415421ac4b236e8cbca8dc890dfe6311ab` |
| pattern tests and dev's `globMatch` case, on `4733928` | 1 | `patterns-tests-before.log` | `6db2fbb3d3a39fd4d5fa84285a005c24625c988089d503d359c4970ef8699209` |
| affected tests side by side on `ef6914f` | 0 | `patterns-affected.log` | `559e97e136e1623f1ec010a511ab7f16a1ce325f5931376e1876178b28c3e0bd` |
| `node tools/redesign/run-harness-tests.cjs private/core-join` | 0 | `patterns-suite.log` | `5142db9107f82d5cea20357fa09ff62e67843ed53e403962f68fb1ebc5e82146` |
| the same with TEMP set to a short name | 0 | `patterns-suite-short.log` | `5142db9107f82d5cea20357fa09ff62e67843ed53e403962f68fb1ebc5e82146` |
| `node tools/redesign/gate/gate.cjs 2265e7a ef6914f6157a064499b9f97d25575788ebaff2e7 --repo private/core-join` | 0 | `patterns-gate.log` | `ff2bb26cc6fbed45d4b62aaa391e1d84af7d131f2886ddd59ff6eef6326d0222` |
| pattern tests on the code of `ef6914f` | 1 | `plain-names-before.log` | `ebd9f1adc49b64549a8eeb0488b582aeb6992a5764297e2fd288c51ac8a6e18c` |
| affected tests side by side on `239d162` | 0 | `plain-names-affected.log` | `8ab95e8cb75d6388439b45385d3686cf35b2141a0900c662f24756d1986957e1` |
| `node tools/redesign/run-harness-tests.cjs private/core-join` | 0 | `plain-names-suite.log` | `e8ff71cfc2d6f0941279f364d60013309eefd206c5070bd7890999866e5b660e` |
| `node tools/redesign/gate/gate.cjs 2265e7a 239d16279e6b8e74c2b09e3d023d6e0301d43753 --repo private/core-join` | 0 | `plain-names-gate.log` | `e9012105b0b63ae083c66571a993f5133b5fa03d05363ccebe3a864090ee5abe` |
| `node tools/redesign/8-conductor/delegation-rehearsal.cjs private/core-join` | 0 | `build-final-probe.log` | `9d03e0cbd0c959fceeb86ba1a24ce67b574ca38dc837de8e6ca5fc80b1b22e71` |

The first 13 rows were run at the first commit or before it, the next 7 at the second, the next 10 for the third, the next 9 for the fourth, the next 11 for the fifth and sixth, the next 13 for the joined commit, the next 11 for commit `211bd27`, the next 10 for the three commits after it the next 8 for `8bcc907` the next 5 for `3b7bc3c` the next 4 for `4733928` the next 7 for `ef6914f` and the last 5 for `239d162`. The checkers' own runs are not in these logs. The two `claims-probe` scripts are the lead's, in `private/core-join-evidence`.

Logs are in `private/redesign-logs/exclusive-claims/`. The timing and `finish --next` checks were run by hand and have no saved log.

## Decision

**Adopted.** Each part of the rule is met on `239d162`. Independent checks covered the first, fourth, sixth and joined commits, `211bd27`, `8bcc907`, `3b7bc3c`, `ef6914f` and `239d162`. Candidate merged it at `363c7edd63a9c36a676177ed3bf613bb02f6d0fb`. It is not installed.

Changed: `begin`, `files add` and `adopt` refuse a file another session's open task lists. The write hook covers claimed folders. `--share` records an owner's decision to share.
Checked: `node tools/redesign/run-harness-tests.cjs private/core-join` -> exit 0, 499 of 502 passed, 3 skipped
Left over: helpers under one session id, and the ideas in the board note claims-after-freeze.
Record: task 255.
