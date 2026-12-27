# The next version: direction, plan and queue

**Closed 23 December 2026. [PROJECT_PLAN.md](../../PROJECT_PLAN.md) is the current plan.** This page stays because four paused queue items refer to it. It combines two reviews of the overnight candidate: [review A](https://github.com/jkind9/TaskSystemAudabilityHarness/blob/91d8576af38f3e5b1d27366615bd92f93693c140/docs/harness-investigation/review-2026-12-23.md) (task 147) and [review B](https://github.com/jkind9/TaskSystemAudabilityHarness/blob/91d8576af38f3e5b1d27366615bd92f93693c140/docs/harness-investigation/review-2026-12-23-candidate-next.md) (task 148). Where they differ from this page, use this page. The queue is on the [board](../../task_list/SESSION.md). Nothing has been built, run or installed yet.

## Direction

**Make the harness the thing you use for work you leave running, and make its records worth reading.** Stop trying to make the worker smarter with more instructions.

- **Do not release `fa2be3b`.** Build one more version on top of it, called *next* here.
- **Next should report better, not answer better.** It should say what was found, whether to rely on it, and what proves it. Neither review found a change shown to give Luna more right answers at this cost.
- **Use the harness for queues. Skip it for one short question.** On single tasks it costs 85% more tokens than plain Luna for similar answers. In the one queue screen with both, it cost 14% more. That figure comes from six sessions, and the true one could be anywhere from 6% less to 43% more.
- **Prefer facts the tool can record over promises the worker writes.**

## Terms

- **Plain Luna:** GPT-6 Luna in Codex with no harness. **Fixed dev:** build `167ecf8`. **Candidate:** build `fa2be3b`.
- **Lean:** build `b05f3ad`, the candidate before two coding repairs. **Fuller build:** `a265f6a`, which is lean plus a second check, a comparison receipt and a closing report.
- **DISCERN:** a public benchmark of data analysis tasks, scored 0 to 3. **Weak** means below 2. **Held-back** tasks are the subjects we have never opened.
- **Closed as good:** the record tells the owner the result can be used, but the answer is weak.

## What the reviews agree on

1. Build the closing report first, alone, on `fa2be3b`.
2. Leave out the worker's own second check. Weak answers closed as good went from 5 to 8 of 18 with it.
3. Hold the comparison receipt. Only unit tests support it.
4. Add no more code-quality rules.
5. The 97% reader score shows that a reader can find two facts the report is built to state. It does not show general clarity.
6. 40 million tokens cannot prove a gain in right answers.

## Where they differ, and what I chose

| Question | Review A | Review B | Decision |
|---|---|---|---|
| How to test the report | Rebuild reports from saved sessions, about 1 million tokens | New live queue run, 24 million | **Saved sessions.** The same sessions give both kinds of report, so only the report changes. The final run then tests it live. |
| What the reader is asked | Open questions, marked against the real score too | Existing reader, plus people | **Open questions.** The old questions repeat the report's own headings. |
| What proves a check | Label who ran it, and recheck the file | Tool saves command, exit code, hashes and commit | **Both, as one change.** The labels come from what the tool saved. |
| Old commands | Remove with the "fewer steps" change | Remove separately, after a scan | **Separately.** Then a fault can be traced to one change. |
| "Can this be relied on?" | Build it | Not proposed | **Build it.** In 14 of 56 cases the answer said "do not use" and the record still said it was fine. |
| Separate reviewer | Try on saved answers | Later | **Try on saved answers, last.** It gets only leftover tokens and cannot change this version. |
| Final run | 21 million, four set-ups | 16 million, four set-ups | **Four set-ups on analysis, three on coding.** See the budget. |
| People reading | Six reports | Five reports | **Six:** two from each of three builds, read by the owner. |

**One correction to review A.** It estimated 5.3 million tokens for the coding final. Saved coding sessions averaged 0.86 million for plain Luna, 1.3 for fixed dev and 1.0 for the candidate. Four set-ups on two problems would cost about 8.4 million and break the cap. I dropped fixed dev from the coding final, because it has already run beside the candidate on four problems.

**One loosened rule.** Review A lets the final build use no more tokens than the candidate. With three queues each, luck could decide that. The firm token test is now the scripted queue, which gives the same count each time. The live run only stops a build that costs over 15% more.

## The changes, in order

Each change is one commit on the one before. A change that misses its rule is reverted before the next begins.

| # | Change | What you will see | Adopt only if |
|---:|---|---|---|
| 1 | **Closing report** built from the records | One line per item: the finding, the main limit, the commit | Readers get at least 30 points more right, after subtracting the score from a mismatched report. They are told to rely on no more weak results than before. No more than 150 words for three items. |
| 2 | **Evidence lines** written by the tool | "Run by the tool" or "reported by the worker", and "changed after closing" | It finds all 10 results that changed after closing among 85 saved records, and every planted fault, with no false alarm on the other 75 |
| 3 | **Fewer steps** | One task needs `begin` and `finish` only | One item takes 2 board commands, a queue of three takes 4 or fewer, and the full test suite passes |
| 4 | **Old commands removed** | Nothing, unless a board uses one | A scan of every board on this PC finds no use, the suite passes, and the task system is under fixed dev's 4,668 lines. Any command still in use stays. |
| 5 | **"Can this be relied on?"** yes, no or unsure, with a reason | The answer appears in the report line | On eight practice tasks: at least 2 fewer weak answers closed as good, at most 1 more right answer doubted, tokens up by no more than 15% |

**Main risk.** Change 5 may make workers doubt sound data. Four of its eight tasks are ones past runs got right, and three of those have clean data. The other four were weak in every candidate run of the final. Its rule about two methods that disagree came from reading failures on seen tasks, so only the held-back tasks test it fairly.

## The final test

It runs only if change 1 or change 5 was adopted. The build is frozen first.

- **Analysis:** three queues of three held-back tasks. Plain Luna, fixed dev, the candidate and next.
- **Coding:** two public problems we have not used, two changes each. Plain Luna, the candidate and next.
- **Choice of tasks:** a script picks them with a fixed seed. The held-back tasks it does not pick stay unopened for a later, larger test.

| Goal | Next passes if |
|---|---|
| Plain English | The Luna reader scores at least 30 points above the candidate, after the control. You can say what was found and whether to use it for at least 5 of next's 6 results. |
| Auditability | Every report line leads to a commit and a file with a matching hash, or says why not |
| Correctness | No more weak answers closed as good than the candidate. Full marks at most 2 of 9 lower. |
| Code | Checks passed no more than 5 points lower. Repeated lines and tangled code no higher. |
| Tokens | The scripted queue uses no more board commands than the candidate. Live tokens are at most 15% higher. |

**Pass all five:** recommend trying next in real work on dev. **Miss one:** say which, and do not recommend release. **Unfinished run:** inconclusive.

This test can show clearer reports, sounder records and large harm. It cannot show that next gives more right answers. A 10-point gain needs about 194 matched pairs, or about 147 million tokens.

## Budget

Worker and reader tokens, in millions. All on Luna except the Haiku check.

| Run | Set-ups | Expected | Most it may be given |
|---|---|---:|---:|
| Report replay | 24 reports, read twice | 0.5 | 1.0 |
| "Relied on" screen | 2 builds, 8 tasks | 5.9 | 6.5 |
| Haiku check | the candidate and next, 1 task | 1.7 | 2.0 |
| Final, analysis | 4 set-ups, 3 queues | 21.7 | 22.0 |
| Final, coding | 3 set-ups, 2 problems | 5.7 | 6.0 |
| Final, reader | 12 reports, read twice | 0.3 | 0.5 |
| Reviewer trial | 24 saved answers | 2.0, a guess | What is left, about 2.0 |
| **Total** | | **37.8** | **40.0** |

The runner stops starting new sessions at its cap, but sessions already running continue. So each run's cap is set below the figure here, and no run starts if it could take the total past 40 million.

## The queue

| Order | Item | Model tokens |
|---:|---|---|
| 1 | `next-bench`: open reader questions, audit of single tasks, timed-out sessions counted | none |
| 2 | `next-report`: change 1 | up to 1.0 |
| 3 | `next-evidence`: change 2 | none |
| 4 | `next-steps`: change 3 | none |
| 5 | `next-retire`: change 4 | none |
| 6 | `next-rely`: change 5 | up to 6.5 |
| 7 | `next-freeze`: full suite, Haiku check, name the build | up to 2.0 |
| 8 | `final-setup`: prepare held-back tasks and new coding problems | none |
| 9 | `final-analysis` | up to 22 |
| 10 | `final-coding` | up to 6 |
| 11 | `final-reader`: score the reports and prepare your six | up to 0.5 |
| 12 | `final-owner-read` | none; **waits for you** |
| 13 | `next-reviewer`: separate reviewer on saved answers | what is left, about 2.0 |
| 14 | `next-decision`: adopt, reject or inconclusive | none |

Results go in `docs/harness-investigation/next-version/`, one page per item.

## Left out for now

- **The comparison receipt.** Try it on one real comparison from your own research first.
- **A fresh worker for each queue item.** Single sessions cost less per task than queues, so it may save tokens. It needs records good enough to hand over, which is what this version builds.
- **Long queues, owner holds and two workers at once.** Still untested. They are the next gap to close after this version.
- **The `.venv` fault in installed dev.** `finish` checks installed packages as if the worker wrote them. The fix is in the candidate. Moving it to dev alone is a separate decision for the owner.

## What needs the owner

1. The word to start. Building the queue did not start it.
2. Reading six short reports at item 12.
3. The release decision at the end. Nothing here installs, pushes or merges.

I made three choices the reviews had left to you. Change them before the run if you disagree: reports of up to 150 words, "unsure" as an accepted answer, and removing old commands in the clone if nothing uses them.
