# Second round: plan

**23 December 2026.** The owner asked for the queue to run in full and, if the candidate falls short, for rounds of research, improvement and retesting. It fell short: three of its final tests ran out of tokens. No finished test in the final has failed.

## What the research says to do

The [research page](round-2-research.md) leaves one improvement worth testing, a separate reviewer. Three others are dropped:

- **Run each task twice and compare.** It could catch between a third and a half of weak answers at best, for about double the tokens.
- **Treat "not usable" in the worker's own file as a doubtful result.** In 235 saved records, 35 were closed as good against their own file. 17 of those answers were weak and 18 were right. The new report already prints the file's "no" beside the verdict.
- **More instructions to the worker.** Tried twice, failed twice.

So the build stays `1c82b25` unless the reviewer passes. The round mostly finishes the tests that ran out.

## Order, cheapest first

A miss at step 1 or 2 changes the build or the plan before the expensive steps start.

| Step | What runs | Passes if | Expected | Most it may use |
|---:|---|---|---:|---:|
| 1. `r2-reader` | The model reader, twice, on the ten finished live reports | New build at least 30 points above `fa2be3b` after the control | 0.3 | 0.5 |
| 2. `r2-reviewer` | A fresh Luna on 12 weak and 12 good saved answers | At least 7 of 12 weak flagged, at most 2 of 12 good ones | 1.5, a guess | 2.5 |
| 3. `r2-coding` | The four coding sessions that did not run | Against `fa2be3b`: checks passed at most 5 points lower, repeated lines and tangled code no higher, tokens at most 15% higher | 7 | 10 |
| 4. `r2-analysis` | Two new queues of three unseen tasks, `fa2be3b` and the new build | See below | 10.4 | 14 |
| 5. `r2-decision` | Nothing | All five goals met | 0 | 0 |
| **Total** | | | **19.2** | **27** |

Figures are millions of raw tokens. This round's limit is 27 million, separate from the first round's 40.

## The analysis rule, set before the new run

Three queues gave token ratios of 0.56, 1.25 and 2.41, so one more small run could land anywhere. The new run is therefore judged together with the three finished pairs of `next-final`: five queues and 15 tasks for each build.

- Weak answers closed as good: no more than `fa2be3b`. So far 2 each.
- Full marks: at most 3 of 15 lower. So far 6 against 7.
- Raw tokens: at most 15% higher in total. So far 14.2% higher.
- Every report line leads to a commit holding the scored file, or says why not.

The two new queues are also reported alone. If a session does not finish, the result is inconclusive.

**A known weakness.** I set this rule knowing how the first three queues came out. They pass it narrowly, so it does not hide a miss, but it is not a fresh test.

Only seven unseen tasks remain that this PC can grade. This uses six.

## If something misses

- **Reader misses:** fix the report, then replay it on saved sessions before any live run. **This happened** ([page](r2-reader.md)), so step `r2-report` was added below.
- **Reviewer passes:** build it as one change, then run steps 3 and 4 on the new build.
- **Reviewer misses:** drop it. No reviewer goes into this version.
- **Coding or analysis misses:** name the goal, do not recommend release, and plan a third round from what went wrong.

## Added after step 1: `r2-report`

The rule here was written before the change was tested.

- **Change to the build:** `finish` tells the worker to send the lines as they are, and to change one only where a fact is wrong. Nothing else in the report changes.
- **Change to the scoring script:** an empty reply is a failed reading. It is asked once more, and if it fails again the run is inconclusive.
- **Test:** the three finished live queues of `1c82b25`, four readings each: the message as sent, against the tool's own lines, which is what an unedited message would say. At most 0.8 million tokens.
- **Passes if** the tool's lines score at least as high as the messages as sent, after the control, and a reader would build on no more weak results. This shows only that an unedited report is no worse. The live runs in `r2-analysis` then show whether workers leave the lines alone, and their reports are read again under the original 30-point rule.
- The later steps then test the build with this change.

**Result: missed by 1 point, so the change was taken out** ([page](r2-report.md)). The later steps test `1c82b25`.

**The reader test, set before the new queues run.** It repeats once, after `r2-analysis`, on all five live queues of `fa2be3b` and `1c82b25`, four readings each, at most 1.2 million tokens. The rule is the original one: at least 30 points apart after the control. This is the last reader test in this round, whatever it shows. The earlier miss stays on the record beside it.
