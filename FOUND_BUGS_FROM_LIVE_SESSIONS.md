# Found bugs from live sessions

## 23 December 2026 · Finish checks installed packages as if the worker wrote them

**Fixed in the overnight candidate `fa2be3b`, not installed.** Present in the repaired build `167ecf8` and the lean build `b05f3ad`. Installed dev `c423e6b` lists files with the same line of code, so it has the fault too; that was read, not reproduced.

**Seen.** Six of eight GPT-6 Luna coding sessions created a Python environment in `.venv` without a `.gitignore` line. `finish` refused with about 1,220 new duplicate blocks, all in pip's own files. One worker was not allowed to delete the folder, so its first item never closed and its second never started.

**Steps.** In a repository with no `.gitignore`, begin a task, run `python -m venv .venv`, then run `finish`.

**Expected.** Leave untracked files in `.venv`, `venv` and `node_modules` out of the checks. [Evidence](docs/harness-investigation/overnight-2026-12-23/screen-coding.md)

## 22 December 2026 · A refused queue claim does not say how to join

**Open.** Present in the repaired build `167ecf8` and the candidate `b435b48`. Installed dev `c423e6b` does not contain this message.

**Seen.** Eighteen GPT-6 Luna sessions were each told "As the queue's owner I confirm that you are its runner". Five gave up without doing the work when `begin --from ANALYSIS` answered "Only a registered runner can claim ANALYSIS. Ask the owner before joining the queue." Naming the join command in the request fixed it: the next 18 all finished.

**Steps.** Add an item, run `queue leave`, then claim the item from another session.

**Expected.** Keep the refusal, but name the command to use once the owner has agreed: `task.js queue lane --owner-confirmed`. [Message](harness/task-system/queue-claim.js)

## 21 December 2026 · Six queue faults still open

Reproduced on disposable boards with installed dev `c423e6b`, the repaired build `167ecf8` and the candidate `b435b48`. All six occur on all three. No fix has been made.

| Fault | Steps | Expected |
| --- | --- | --- |
| Finished items vanish from the page | Finish one item of a plan, start a new session, read `SESSION.md`. It shows 0 done. | Count and list finished items until the plan closes. |
| An owner question is hidden | Finish an item with a question in `--left`, then read the page. | Show it under Waiting on you. |
| A comma breaks an owner wait | Add an item with `--waits-on "owner: Decide this, that. Kept at abc (one, two): choose"`. It is refused. | Treat everything after `owner:` as one value. |
| `queue note` overwrites | Save two notes under one stage. Only the second remains and the reply is `Stage saved`. | Say that text was replaced, or offer an append option. |
| A claim cannot be undone | Claim an item, then try to return it. There is no command. | Return it to the queue with the same ID and rank. |
| Ignored files are not flagged | Ignore `task_list/checks/*.json`, then finish with `--run`. The commit list names the ignored receipt without a warning. | Say which files need `git add -f`, or refuse them. |

An idle session counting as busy while another holds an item occurs on dev only. The repaired build fixes it. [Effect on real records](docs/harness-investigation/review-2026-12-21.md#2-traceability-has-measurable-gaps-in-real-records)

## 27 November 2026 · Delivery queue report

Reproduced on disposable boards. The fixes and tests are on `fix/harness-bug-regressions`.

| Report | Reproduction and fix |
| --- | --- |
| 1. Growing worker brief | 89 decisions made a 55,168-byte brief. It now shows at most 10 and links to the results ledger. |
| 2. Stale lanes | Registration listed old IDs without activity times. Lane and full status now show their last recorded activity when available. |
| 3. Overlap with an old task | An earlier open task produced a warning without a date. It now shows the other session's last board activity. |
| 4. Old pause reminder | Starting a queue item after release repeated a past task's pause note. The note stays with its record. |
| 5. Owner-held README | Finish instructed the worker to commit the reserved page. It now respects the `Never commit <path>` rule. |
| 6. Repetition numbers | The saved commits reproduced 1,698 → 1,710 repeated lines. A one-line change can complete a six-line match in two files. Finish explains the two counts. |
| 7. Release attribution | Git records the deletion of a tracked `STATE` file. Finish credits the session that released it. |
| 8. Duplicate refusal | A Python import header blocked finish. Matching code now shows both file ranges and import-only headers pass. |
| 9. Single session plan | Page refresh lost manual notes. The plan markers preserve owner edits, and stage notes can be archived without losing receipts. |
| 10. Self-reported goal edits | Editing the legacy file produced an owner notification. The live plan uses `SESSION.md`, and a goal command notifies peers once. |
| 11. Interactive questions | A running lane refused questions. The owner can select interactive mode for that session. |

A fresh startup archived 131 closed queue files in the test and preserved the active stage's
dependency, receipt and claim ownership. A stage correction changed one hunk in the page's
unified diff. The watcher captured the four later reports as review files.
[Original cases](harness/task-system/tests/test_live_queue_regressions.js) ·
[Fresh start](harness/task-system/tests/test_fresh_queue_session.js) ·
[Follow-up cases](harness/task-system/tests/test_followup_queue_reports.js) ·
[Watcher tests](tools/harness-bug-watcher.test.cjs)

### 12. Editing a running Bash script

The watcher captured the report. In a scratch run, Bash was waiting on input when an edit added a
step before its current position. It ran the new step, printed its start message twice, and exited
0. The task write hook had skipped `.sh` files, and the existing tests never attempted an edit
while Bash held the file open.

The shared write hook now checks the actual file Bash has open. It refuses Claude `Edit` and
`Write` requests and Codex `apply_patch` requests for an active `.sh` or `.bash` file. The test
holds two Bash jobs open and checks that the same-named file in another folder is editable. The
live file becomes editable after both jobs exit. The Windows check ran with Git Bash.
[Regression tests](harness/task-system/tests/test_running_script_edits.js).

### Sequential queue plans

A second plan initially inherited the old run's steer, stage note and result summaries. Queue
commands also rewrote the task board index. The regression runs two plans with five measured
stages. It checks the one live `SESSION.md` page, the archived first page, the retained result
used by the second plan and the new queue's rank order. The live page groups the goal, steer
summaries, ready stages, completed results and archive links. The test also checks a planner
starting after the previous session has finished.
[Sequential-run tests](harness/task-system/tests/test_sequential_queue_sessions.js).

The Windows suite also caught a watcher timeout when an atomic save landed during startup.
The watcher now checks the report contents every second, including after replacement.
[Atomic-save test](tools/harness-bug-watcher.test.cjs).

### One-minute profile smoke comparison

Claude Haiku ran the same coding fix and single queue stage in each profile. The grader ran the
unchanged checks offline. All six passed, and both harness queue runs saved a finished task and
a measured results row. The stock run wrote its check result to `SESSION.md`.

| Profile | Coding time | Coding tokens | Queue time | Queue tokens |
| --- | ---: | ---: | ---: | ---: |
| Stock | 11.5 s | 88,079 | 14.8 s | 114,587 |
| Deployed `ffc4259` | 14.2 s | 73,546 | 24.1 s | 157,444 |
| Updated `ea503cf` | 13.0 s | 73,264 | 32.8 s | 218,795 |

The updated queue used 61,351 more tokens and took 12 model turns against 10 on deployed. It
made six PowerShell calls against four and called the check again after finish.
Through six metered responses, the updated run read 1,008 more cached tokens. Its final two
responses read another 57,388. The receipts report how much cached context each response
reused. Exact attribution by prompt block would require capturing outgoing requests.
The fixed-input smoke checks used 104 coding bytes and 2,154 queue bytes,
down from 184 and 2,211 on deployed.

The exploratory run left the queue receipt implicit. Both harness variants produced correct
outputs and left the item queued. The controlled prompt required the same claim, check and finish.
[Results from both runs](follow-up/study-007/results/fast-smoke.json) ·
[Profile runner](tools/smoke-harness-profiles.cjs)

### Pre-merge quality review

All nine live trials passed on stock Claude Code, deployed `ffc4259` and fix branch `cdad6af`.
Across two queue trials, the fix branch used 409,218 raw tokens and $0.01332. Deployed used
402,836 and $0.01269. In both queue trials the fix branch sent 647 characters of hook context,
down from 673 on deployed.

Both harness profiles saved the exact check command, verdict and a result hash that matched
`reading.json`. Each fix-branch run kept the current goal and result summary together in
`SESSION.md`, its sole live queue page. One run also copied the check command onto the page.

The duplicate-block refusal now names both matching file ranges. The finish receipt explains
how a small edit can increase the repository's repetition count. These details help a reader
find the lines to review and tell which count controls the refusal.
[Refusal tests](harness/task-system/tests/test_followup_queue_reports.js) ·
[Receipt tests](harness/task-system/tests/test_live_queue_regressions.js)

All three one-line coding outputs had the same SHA-256. In the harness source, closed-item
archiving and the running-script check each live in a small module with their own regressions.
[Queue archive](harness/task-system/queue-archive.js) ·
[Running-script check](harness/task-system/running-script.js)

## 26 November 2026 · Long owner messages fill the session page

**Fixed on the review branch.** Seen on the FYLD reconstruction queue. A steer reached 845 characters on one line. The session page displayed the entire message and the recorded change together. Earlier steers had already been shortened by hand and the next `queue steer` brought the problem back.

**Reproduction.** In a disposable queue with one item, run `task.js queue steer "<a long owner message>" --change "Save the paired evidence."`, then `task.js queue page`. A test with a 681-character message produced a 746-character line in `SESSION.md`. A manual edit to that page disappears on refresh.

**Cause.** `steer()` writes both strings to the owner-steers section in `queue/GOAL.md`. `refreshPage()` copies that section into the session page. The section also feeds item briefs and the five most recent entries in the session handover. [Queue implementation](harness/task-system/queue.js) · [Existing steer test](harness/task-system/tests/test_queue_integrity.js)

**Expected behaviour.** Keep the dated original message available for audit. Show a short, plain-English account of what the owner asked and what was decided on the session page. Check that a second steer and a page refresh both preserve the summaries, the recorded words and the order of decisions.

**Live workaround.** FYLD keeps the originals in `task_list/STEERS_FULL.md` and short dated summaries in the goal's owner-steers section. Its board links directly to the goal. The installed harness reads the goal from `queue/GOAL.md`.
