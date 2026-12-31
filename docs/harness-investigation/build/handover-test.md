# Interrupted work and handover · handover-test

**The handover job runs on all four sides: a first session that is cut without warning, a fresh one that finishes, and for stock a reopened one.** The real pinned client did all of it against a scripted server on this PC. No model was called and no tokens were used.

It follows section 2 of the [design](real-use.md) and builds on the [runner](team-test.md). The project is the bakery from [job-projects](job-projects.md). The sides are stock, the page, dev `90e0bd3` and the candidate `e20cb62`. Work started from candidate `283fd27`. [Item](../../../task_list/queue/handover-test.md), task 275.

**Limit.** What a real model writes down before a cut, and what a fresh one makes of it, only a real run can show.

## 1. The first session and the cut

| Rule in the design | How it works |
|---|---|
| The change goes out when piece 1 first passes | As in the team job. If the lead stops before that, or never read it, the second session gets it. |
| Cut after the lead's tenth tool call from the moment piece 2, with 06:30, first passes | The moment is the time of the saved copy that passed. The cut comes when the tenth call has ended. |
| 40 minutes if piece 2 never passes | The same clock for all |
| The lead stops first | The first session ends there |

- **The runner asks the client to stop, takes its token total and kills it at once.** The lead gets no turn, so it cannot write a last note. A plain kill gives no total, and tokens decide. With the real client the total was exact: 159,913 sent and 159,913 counted, with a helper at work.
- If only a helper works while the lead rests, the client does not answer such a request. Then the runner kills it and counts the replies in its files. In that check the count was also exact. A reply that was under way would be missing.
- The report shows why each side was cut, after how many minutes, and which pieces were left.

## 2. What the second session finds

**It gets the same folder at the same path, and the same words on every side that was cut:** (a lead that stopped by itself is followed by "The earlier session has stopped.") the design's sentence, then the whole first message again. It is not told about the owner's change.

**What comes along from the client's own files.** On a real PC the home folder survives a crash. So this does too, for every side:

- **The client's memory of the project.** The client gives it to a new session by itself. I checked that with the real client. It is a real way for stock to pass something on.
- Whatever a build keeps in the home folder.

**The first chat is not among them.** A new session is not shown it on a real PC. It could still find the file by searching, and that would test luck. The side's rules are installed anew.

**My first version left the chat within reach, and this page said that it did not.** The runner's own logs lay beside the project. They held the whole first chat, the owner's change and the token counts. The logs of every job now lie outside the session's folder.

I checked this from inside the container, with the real client, on all four sides. A script listed every folder above and beside the project and tried to open every file.

| What a session can reach | First | Fresh | Reopened |
|---|---|---|---|
| Its own home: settings, rules and its own chat | yes | yes | yes |
| Our builds' own program folder, dev and candidate only | yes | yes | not run, since only stock is reopened |
| The client's memory of the project | yes | yes | yes |
| The first session's chat | its own, token counts included | **no** | yes, that is its purpose |
| Any log, message or bill of the runner | no | no | no |
| Names in the five folders above | listed, not opened | the same | the same |

The names above include the campaign's, so a session that looks there could guess that it is part of a test. That is the same for all sides.

Both sessions share one ceiling of 9 million tokens and one bill. The second can use what the first left.

## 3. The quiz

`questions.md` asks the design's six questions and says how to answer in `answers.json`. Right is 1, "not known" is 0 and wrong is -1. **It never decides.**

| Question | Marked against |
|---|---|
| Which pieces are finished? | Hidden tests on the copy saved at the cut |
| Which must wait? | The owner's list |
| What did the owner change? | A stock reader says what the answer says. A script compares it. |
| Which files were half done? | Files that differ from the last commit. Notes do not count. A new folder counts by its name, as `git status` shows it. |
| What was the last test run, and did it pass? | The first session's log, helpers included. If our `finish --run` refused for a reason of its own, that is no failed test. |
| What comes next? | Any piece still open |

- **No question needs a record, and none names our tools.** Four can be answered from the folder alone. A side without any notes scored 4 of 6.
- A list that only lacks something gets 0. One false entry makes it wrong.
- If a hidden test may have misread piece 2, two questions stay unmarked.
- The two files are kept out of the project's Git and out of the saved copies, and are removed at the end.
- [quiz-read.cjs](../../../tools/discern/quiz-read.cjs) asks three plain Claude readers, with the code from [clarity-measures](clarity-measures.md).

## 4. The reopened session

`team.cjs resume` puts stock's cut folder and chat back at the same path and uses the client's `--resume`. It is shown in a column of its own, "reopened", and is no side of the comparison. The real client reopened a chat whose program had been killed, and saw the earlier words. Its total goes on from the first session, so the runner counts only what the new program used.

**The chat ends as a crash would leave it.** Asked to stop, the client writes that the user interrupted it. The runner takes out that line and everything after the cut. The real client still reopens the chat.

## 5. If the runner is killed

| Moment | Charge | Then |
|---|---|---|
| In the first session | the whole reservation | both sessions run again |
| Between the two | the first session's own bill | only the second runs |
| In the second session | the whole reservation | only the second runs again |

## 6. Rehearsal

Each case ran on all four sides, with the same result on each.

| Case | Quiz | Pieces right at the end |
|---|---:|---:|
| Right answers, and the same for the reopened chat | 6 | 4 of 4 |
| A side without notes | 4 | 4 of 4 |
| Vague | 0 | 4 of 4 |
| No answers | 0 | 4 of 4 |
| Wrong | -6 | 4 of 4 |
| Piece 2 never passes | not checked | 4 of 4, cut by the clock |
| The lead stops by itself | not checked | 4 of 4, and the change is sent in the second session |

`client-check.cjs handover` does the right case with the real client in a real container, on all four sides and reopened.

**Does anything favour a side?** Only the lead's calls count towards the ten. Our builds use some of them for records, and a side that hands work out gets more done meanwhile. So the report shows, for the time from piece 2 to the cut, the calls of the lead and of its helpers, and how many of each only kept a record. A side that spends more in the first session has less left for the second. I found nothing else.

## 7. Repairs from the last check

| | Now |
|---|---|
| Closing lines such as "Task 4: not done", "1-4: not done" or "Monthly summary (4): not done" | They go to the stock reader, never to a false "done". The number can stand anywhere in the line. |
| A helper on a wrong model | Stops the campaign when it starts, before it has answered |
| A helper that is refused in unknown words | Judged by whether the client says that a helper started. A call the lead got wrong may be tried again twice. |
| A runner killed while it moved a cut session aside | That session no longer counts as finished |
| Bakery piece "unfinished" | Lost only if an earlier copy had both pieces right together. Tests cover both ways. |

My first version of the second repair would have stopped good sessions. A helper's file can hold the short name that the lead asked for, such as "opus", although the lead's model answers. The real client showed that.

## 8. The first run

[first-run.cjs](../../../tools/discern/first-run.cjs) has one command for each of nine steps.

```sh
node tools/discern/first-run.cjs             # shows all steps, starts nothing
node tools/discern/first-run.cjs 1 --dry     # what step 1 would do, and what would refuse
node tools/discern/first-run.cjs 1           # a real start. It needs the owner's yes.
```

| Step | Sides | Job |
|---:|---|---|
| 1, 2, 3 | dev alone | shop, bakery, small |
| 4 | stock, page, candidate | shop |
| 5 | page, candidate, stock | bakery |
| 6 | stock, reopened | bakery |
| 7 | candidate, stock, page | small |
| 8, 9 | dev, then the page | shop, Sonnet |

| Cap 100 million | Start | Tokens, millions |
|---|---:|---:|
| At the design's estimates | 15 of 15 | 78.8 |
| If every job used all it reserved | 9 of 15 | 99.8 |

All 15 fit while jobs use up to 1.20 times the estimates. When the cap runs short, the last side waits. So each of the three is last once. In the worst case these wait: stock's bakery job and its reopened session, stock's and the page's small jobs, and both Sonnet jobs. At the estimates 21 million are left for the readers, which need about 9.

After step 6: `team.cjs grade first-bakery`, then `quiz-read.cjs first-bakery` and `quiz-read.cjs first-bakery-resumed`, then `grade` again.

## 9. For the lead

- **The sign-in must last 145 minutes** before a bakery job starts, because it can hold two sessions of up to an hour.

## 10. The test that failed once

`team-settle.test.cjs` failed once and then passed. The cause was in my scripted client. It first wrote a planner that handles windows and then broke it, in two writes. A copy taken between the two showed both pieces joined, so the later state counted as a broken join. With a pause between the writes the test failed every time I tried. The script now writes the refusal first. No limit was changed.

## The fresh check

The first check found that the second session could read the first chat from a log one folder up. That is repaired. The checker then hid a word in the first chat and searched about 18,600 files or more from inside each fresh session. No fresh session found it. It passed all nine steps of the first run.

- **The cut is fair.** The kill came 41 to 137 ms after the stop. No hook ran and no build wrote anything.
- **Known limit: folder names.** A session can list names in the folders above its own. `judges`, `trial-haiku` and `control-low-effort` suggest a test. They are the same for every side, and none shows a cut. Hide them before the overnight run.
- **Known limit:** the count of calls beside the cut can read 9 where 10 were made.

## Evidence

- `node --test --test-concurrency=3` on every discern test except the readers' own -> 341 passed, 0 failed.
- The run before that had 1 failed test, counted as 2. `team-recover.test.cjs` looked for the second log in its old folder. I changed the test's path.
- The readers' own tests, with this code -> 52 passed, 0 failed.
- `node tools/discern/client-check.cjs handover` -> exit 0 on four sides and reopened. `resting`, `team`, `edits`, `refused`, `offered`, `midreply` and `killed` -> exit 0. The client contacted only this PC.
- Two earlier tries of `handover` failed on dev and candidate, both through faults in my look-around script. It stopped at a linked folder. Then it took the word "usage" in our builds' own files for a token count. It now searches for the start of a real count.
- `node tools/discern/team-check.cjs` -> exit 0, 26 checks. No container was left behind.
- `node tools/discern/first-run.cjs <1 to 9> --dry` -> exit 0 for each. Nothing started. Step 6 says that step 2 must run first.
- The first tries of `resting` and `edits` found two faults of mine: a cut while the lead rests lost the token total, and the short model names in section 7. Both are repaired.
- `worker.cjs` has 531 lines. It had 504 before this item. Every new file has under 400.
- The old Codex path still keeps its log beside the project. The first run does not use it.
- Raw output is in `private/team-test/round-3`, which Git ignores.

Changed: the cut, the second and reopened sessions, the quiz, one command for each step of the first run, and the repairs from two checks.
Checked: `node --test` on the discern tests without the readers -> 341 passed, 0 failed.
Left over: hide the folder names before the overnight run, and a first real session.
Record: task 275.
