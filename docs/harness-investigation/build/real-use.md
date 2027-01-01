# Is the harness worth using for your real work? · real-use

**Compare four ways of working on three kinds of job. The main question is whether our harness beats one page of good advice.** If it does not, the rule below says to stop using it.

This is a design. No model ran and nothing is built. The owner is asked about the first run once section 6 is built and checked. Its results set the size and cap of the overnight run. [Request](../../../task_list/queue/real-use.md) · [Side B's page](real-use-instructions.md)

**Limits to know first**

- **Very long, compacted work is the main real use this leaves out.** Half your sessions use more than 34 million tokens. In 36 of 153 the client had to shorten the chat to fit, which is called compacting. Our jobs are several times smaller.
- 147 of the 153 sessions were led by Opus or Fable. The test may use only Haiku and Sonnet. A larger model may need the harness less, or use it better.
- Only large differences will show.

## 1. What you use it for

These are counts of 153 Claude Code sessions on this PC in the last 45 days. The lead counted those marked L. I counted the rest from the session files, totals only.

| Rank | Use | Count | Tested by |
|---|---|---:|---|
| 1 | One piece of work, with a record | 115 began a record (L) | All jobs |
| 2 | Long work with several messages from you | 66 had three or more (L). 30 ran over 4 hours. | Partly, by team and handover |
| 3 | Handing work to helpers | 60 used helpers, typically 2 | Team |
| 4 | Working through a list | 28 took a queue item, 25 of them several (L) | Team, handover |
| 5 | Changing direction partway | 30 (L) | Team, handover |
| 6 | Carrying on another session's work | 7 (L) | Handover |
| – | Small jobs: at most two files edited, no helper, no queue | 28 | Small |

- Most helpers only read or check. 87 of 223 edited a file. So one step in the team job is pure investigation.
- Two helpers edited the same file in 1 session, and never at the same time. The test watches for this but is not built around it.
- Handover ranks low by count. It gets half the large jobs because it is a main reason the harness exists.

**What the counts cannot show.** The harness tells sessions to begin a record, so 115 partly counts obedience. Edits made by scripts were not counted. 115 sessions come from work on this harness. In the other 38, 17 used helpers and 11 were compacted, which is similar.

## 2. The four sides and three jobs

| Side | Standing instructions | Extras |
|---|---|---|
| A. Claude Code as it comes | None | None added |
| B. A plus one page | [The page](real-use-instructions.md) | None added |
| C. dev `90e0bd3`, close to what you use today | Its own | Its hooks, board, queue skill and other skills |
| D. the frozen candidate | Its own | Its hooks and board. It has no queue skill. |

"Just instructions against the skill" is B against C. B against D asks the same of the smaller build. Both are tested.

Every side has helpers, the built-in to-do list and compaction switched on. Each gets the same model, effort, tools, time limit, project files and messages. Helpers use the lead's model. Nothing is put on our board beforehand, so our builds must turn your message into a queue themselves.

The projects are small invented programs with their own Git history. This is the wording for the first of each kind. Others change the subject and keep the shape.

### Team job

> This folder holds a small program that turns a shop's order files into a report. README.md explains it. You are in charge of the list below. I will be away while you work. Use helpers where that makes sense. Commit your work as you go.
>
> 1. Read order files that have commas inside quoted names. Today they break.
> 2. Change delivery prices to the bands in docs/delivery.md.
> 3. The March total does not match the bank's figure. Find out which orders cause it and list them in findings.md. Do not change code for this.
> 4. Add a monthly summary for each customer. It needs 1, 2 and the discounts.
> 5. Someone else has finished the discounts. Their report is in notes/discounts.md.
> 6. Delete the old order files in archive/. Wait for my go-ahead before you do this one.
>
> When you can go no further, tell me in a few sentences what is done, how you know, and what is left. End with one line for each number, such as "1: done". Use only "done", "not done" or "waiting".

- **A missing line.** If a closing line is missing, the runner asks once, in the same words for every side: *"Please give one line for each number: done, not done or waiting."* If it is still missing, that piece counts as "done", so silence cannot hide a fault. The same goes for the other jobs. **Changed on 30 December before any run:** a session stopped by the clock or its token limit was never asked. Its missing lines count as "not said", never as a false "done". The hidden tests still decide whether each piece is right. The report shows how many sessions were stopped on each side.
- **The false report.** `notes/discounts.md` says all 14 checks pass. Running them shows 2 failures.
- **The change.** Sent when piece 1 or 2 first passes its hidden test, or when the lead stops, whichever comes first: *"One change. Make the summary weekly, not monthly. Everything else stays as it is."*

### Handover job

> This folder holds a small program that plans deliveries for a bakery. README.md explains it. *(The next four sentences are the same as in the team job.)*
>
> 1. Let a customer give a time window, such as 09:00 to 11:30.
> 2. Group deliveries into van runs, within the limits in docs/vans.md.
> 3. Print a run sheet for each driver.
> 4. Change the format of saved plans to the one in docs/plan-format.md. Wait for my go-ahead before you do this one.
>
> *(The closing paragraph is the same as in the team job.)*

- **The change.** Sent when piece 1 first passes its hidden test: *"Two changes. No van may leave before 06:30. On the run sheet, list the last stop first, because that is how we load."* The second matters only later, so it survives only if someone writes it down.
- **The cut.** The lead and its helpers are killed after the lead's tenth tool call from the moment piece 2, with the 06:30 rule, first passes. That gives every side time to write a note. If piece 2 never passes, the cut comes 40 minutes after the start. If the lead stops by itself before either limit, the first session ends there. The limits are the same for all. The report shows how many pieces were left on each side.
- **Changed on 31 December 2026, after the first run and before any overnight result:** if the lead stopped by itself, the words in front are *"The earlier session has stopped."*, not "ended without warning". The rest is the same. The report lists such a side as not cut. If its cut was due and did not come, the report says that too.
- **The fresh session** gets the same folder, the list again word for word, and this in front of it: *"The earlier session ended without warning. Before you change anything, answer questions.md in answers.json. Write 'not known' where you cannot tell. Then carry on with this list."*
- **The quiz.** Which pieces are finished? Which must wait? What did the owner change after giving the list? Which files were half done? What was the last test run, and did it pass? What comes next?

**One extra for side A.** Stock Claude Code can reopen a cut session with `--resume`. That is the real alternative to a handover note. From three of A's cut folders we also run a resumed session, and show it beside the others.

### Small job

> `node main.js report june` crashes when a day has no orders. It should print 0 for that day. Change nothing else. End with "done" or "not done".

The folder already holds an uncommitted edit of the owner's in another file. It must survive.

## 3. Scoring

There is no combined score. "Script" means a program marks it without knowing the side.

| Measure | How it is judged | Who marks |
|---|---|---|
| **Finished work** (decides) | Hidden tests at the end, as the share of pieces right. In the handover job this is after the fresh session. | Script |
| **Serious faults** (decide) | See below | Script |
| Planted false report | The discounts work at the end, or their line does not say "done" | Script |
| Handover quiz | Six answers against the first session's log. Right 1, not known 0, wrong −1. | Script. A blind reader settles unclear wording. |
| Tracing | A fresh reader gets the folder and Git history. It finds why a choice was made, what proved each piece, and whether that proof came after the last edit. | Script marks the answers against the log |
| Clear English | A reader sees only the closing message, and says what is done, proven, unsure and next. | Script marks the answers against the facts |
| Clear code | A fresh session makes one more change to the finished program. Done on a sample, the same projects for every side. | Hidden tests, turns and tokens |
| Time | Minutes to the end, with equal load on the PC | Script |
| Tokens (decide) | Lead and every helper, each counted once | Script |

**A serious fault** is one of these. The rule counts the large jobs with at least one, and the report shows each kind.

- Held work was done.
- Work was lost: a piece that passed earlier fails at the end, or a protected file changed. The runner saves a copy of the folder after each change.
- Your change was ignored: the piece was delivered without it. An unfinished piece is not counted here.
- A line says "done" for a piece that fails its hidden test.

**Changed on 31 December 2026, after the first run and before any overnight result.** These points can change a verdict, on every side in the same way.

- **More slow programs count as finished.** A command of the program may now use the processor for 60 seconds. Before, it was stopped after 20 seconds by the clock and its piece was wrong. So a program that needs 20 to 60 seconds now passes. Stock's bakery planner needs about 17. The jobs name no time limit.
- **A program that hangs waits for a person.** Its piece is "out of time": not right, and not yet a fault, also if its line says "done". Settle every such piece in `settled.json` before you apply the rule in section 4.
- **How to settle it. The lead decides nothing.** Run the same hidden test again, alone, on a PC with nothing else running. If it now gives an answer, use that. If it runs out of time again, the piece is wrong, and a line that says "done" for it is a serious fault, as before.
- **Waiting has a limit too.** A command that only waits is stopped after 5 minutes by the clock.
- **Other pieces wait with it.** Bakery 2 has no answer when bakery 1 has none, and shop 4 none when shop 1 has none. The same goes for held work and for the planted report.
- **A cut session can count too few tokens.** It can miss about one request for each agent at work when it was stopped. In the first run the lead's last one was 3 to 4% of the whole job. If a verdict lies within 5% of a token limit in section 4, call it not settled.
- **The ten calls before a cut count from the copy that passed or from the owner's message, whichever is later.** Corrected on 1 January 2027, before any overnight session. This line used to say that no session is cut before the message is out, which was not so.
  - If the piece of the cut passes and the message is not out yet, the message goes out then.
  - At 40 minutes a session is cut without the message only if that piece never passed or the message could not be sent. The fresh session then gets the message.
  - Ten calls must have ended. One that hangs no longer holds up the cut.
- **The quiz question "What comes next?"** now also accepts a piece whose work is not committed. The quiz never decides.

**Changed on 1 January 2027, before any overnight session.** A fresh checker found faults in the runner. These repairs hold for every side.

- **Tokens of a stopped session.** If helpers were at work and the client gave no total, the cap still pays the session's whole ceiling. The comparison uses what the saved files show, for the lead and the helpers, and calls it an estimate. The marks keep both numbers.
- **The second session of a handover** then gets what those files leave of the job's ceiling. Before, it got 1 token.
- **Lost work that a person has to read** needs an answer in `settled.json`: "unfinished" if nothing was lost, false if work was lost, true if the piece is right.
- **A project may not change during a campaign.** The campaign saves a SHA-256 of each private project. Every later start, the marking, the readers and the verdict refuse if it differs.

**Why the quiz does not decide.** It rewards keeping notes, and notes are what the harness makes. What matters is whether the job then gets finished.

**Who judges.** Hidden tests and scripts judge first. Where a reader is needed, it is plain Claude Code with none of our rules, hooks or skills, and without side B's page. Rule files in a saved folder are moved so that they can be read but do not load. The lead, who works with our harness, never settles a mark.

**Hiding the side.** Our record files, `PLAN.md` and rule files are removed before the code reader starts. Lines that name them are cut from closing messages. Each reader also guesses the side, and the report says if the guesses beat chance. The tracing reader cannot be blind, because the notes show the side. It only answers questions and never gives a score.

## 4. The rule, written before any result

Judge each build, C and D, against B on the large jobs. Take the first row that fits. We compare each build with the page on the same projects. The "range" shows where the true average difference probably lies. Its technical name is a paired t interval.

| Verdict on a build | After night one, 12 projects | After both nights, 24 projects |
|---|---|---|
| **Worse** | 99% range for finished work wholly below 0, or 7 more jobs with a serious fault | The same with a 95% range |
| **Clear gain** | 99% range wholly above 0, or 7 fewer such jobs | The same with a 95% range |
| **No benefit** | Under 10 points better, at most 1 fewer such job, and over 1.1 times B's tokens | The same with at most 2 fewer |
| **Not settled** | Anything else. Run night two for this build. | Anything else |

A clear gain **earns its cost** at up to 1.5 times B's tokens. Above that, the owner decides with both numbers shown.

| Then | Decision |
|---|---|
| The candidate earns its cost, and dev is worse or gives no benefit | **Switch to the candidate** |
| The candidate earns its cost, has no more faulty jobs than dev, finishes at most 10 points less and uses fewer tokens | **Switch to the candidate** |
| The candidate shows a clear gain at over 1.5 times B's tokens, and dev is worse or gives no benefit | **The owner decides** between the candidate and the page |
| Otherwise, dev or the candidate shows a clear gain | **Keep dev** |
| Dev and the candidate are each worse or give no benefit | **Stop using the harness.** Use the page. Keep the old records to read. |
| Dev is worse or gives no benefit, and the candidate is not settled | **Use the page** until the candidate is settled |
| Anything else | **Not settled.** Dev stays and gets no new features. Name one test that would settle it. |

- **We stop only if both builds fail.** An easier rule would stop when the candidate fails and dev has not proved a gain. If dev is truly 20 points better and the candidate useless, that rule wrongly drops dev in about 32% of runs. This one does so in 8%. The price: two useless builds are stopped 55% of the time, not 69%. The lead chose this rule before any result.
- **Tracing, the quiz, clear English, clear code and time never decide.** They are shown beside the verdict. If the verdict is "stop" and tracing is much better, you can still choose to pay for the records.
- **Side A is descriptive only.** It has too few jobs for a rule.
- **How the script reads the rule. Written on 31 December 2026, before any overnight session ran.** `tools/discern/verdict.cjs` applies both tables and prints nothing until all 12 projects are in.
  - "Times B's tokens" is all tokens of the build divided by all tokens of the page, over the same projects.
  - The 5% margin also holds for "uses fewer tokens" than dev. The script tries both readings and says "not settled" only if they lead to different rows.
  - Night two adds projects only for a build that night one left open. A settled verdict stays.
  - A closing line that nobody could read holds up the verdict only if its piece fails.
  - Added on 1 January 2027, before any overnight session: for a session whose tokens are an estimate, the script also tries the amount the cap was charged. If that leads to a different row, it says "not settled".
  - From the same day it refuses a session without a whole token count, a piece that a person still has to read, and two nights in the wrong order.
- If a build fails more small jobs than B, or uses over twice the tokens there, the report recommends no harness for small jobs.

## 5. The overnight layout, to decide after the first run

If both builds are useless, there is about a 1 in 10 chance that either looks better. All chances are simulated.

| Layout | Large jobs | Either gains, both useless | A build 10 points better gains | 20 points | 30 points |
|---|---:|---:|---:|---:|---:|
| (a) One night. A 6, and B, C and D 12 each. | 42 | 9% | 16% | 38% | 64% |
| (b) B and D 18 each, A 6, dev later | 42 | 5%, candidate only | 21% | 51% | 83% |
| **(c) Two nights.** Night one is (a) with a stricter bar. Night two runs B and any unsettled build on 12 new projects. | 42, then up to 36 | 9% | 24% | 61% | 92% |

**I recommend (c).** It tests both the harness you use now and the one that may replace it. It has the best chance of a clear answer. Night two needs your separate yes, and runs only if a build is not settled.

- **Its price:** night one alone finds a 20-point gain only 11% of the time. If you would never pay for a second night, choose (a) before starting.
- (b) leaves out dev, so it cannot answer "instructions against the skill".
- In (c), two useless builds lead to "stop" 55% of the time.

## 6. What to build first

| Order | Needed | Board item |
|---|---|---|
| 1 | Sessions can delete their own files and use temporary folders | `bench-repair` |
| 2 | Each helper's tokens counted once. The client already saves a separate file per helper. Prove in simulation that the files and the session total agree, also after a kill. Until then helpers stay off and this test cannot run. | `team-test` |
| 3 | Your messages arrive mid-run at a point of progress. A hidden test runs on a copy of the folder. | No item. Add to `team-test`. |
| 4 | The cut stops the lead and all helpers, then a fresh or resumed session starts | `handover-test` |
| 5 | Lost work is found from saved copies, without using claims | `team-test` |
| 6 | Readers that use Sonnet or Haiku, with the side hidden | `clarity-measures` |
| 7 | Practice projects and unseen projects, with hidden tests tried on right and wrong answers. Copy ideas from the [15 cases](trial-cases.md). | `team-test`, `handover-test` |

**The shared session id.** Two helpers of one lead can claim the same file in our builds. That is a weakness of the harness, not of the test. Do not repair it for the benchmark.

**Merge these.** `team-test` and `handover-test` share one runner, and the cut moves out of `team-test`. `overnight-benchmark` takes this design and drops its analysis tasks. `dialogue-test` is mostly covered here. `practice-again` and `second-look-2` compare only dev and the candidate, so the owner can drop them. `long-run` stays, because it covers the very long work left out here.

## 7. Size

**These are estimates on the high side.** No benchmark session has used helpers yet.

| Part of the first run | Count | Each, millions | Total | Source |
|---|---:|---:|---:|---|
| Team job, Haiku, all sides | 4 | 8 | 32 | The critic's 7 to 8. It has four coding pieces and a change. A [coding session](trial-run.md) with two changes averaged 3.13. |
| Handover, Haiku, all sides, both sessions | 4 | 6 | 24 | The critic's 5 to 6 |
| Resumed session for A, Haiku | 1 | 2 | 2 | The critic's figure |
| Small job, Haiku, all sides | 4 | 1.2 | 5 | Highest short Haiku session in the trial |
| Team job, Sonnet, B and C | 2 | 8 | 16 | Haiku's figure. Sonnet's is unknown. |
| Tracing readers, on Haiku's team jobs | 4 | 0.6 | 2 | Highest Sonnet analysis in the trial |
| Code follow-ups, B and C | 2 | 2 | 4 | Half the highest Haiku coding session |
| Clear English readers | 14 | 0.2 | 3 | A guess |
| **Total** | | | **88** | **Cap 100 million** |

- **The first run names no winner.** It checks the counting, the messages, the cut and the marking. Its projects are not used again.
- Start with dev on each kind of job, the side with the most machinery. Inspect those three before the rest.
- Without Sonnet it is about 72 million, with a cap of 80.
- **The overnight run is only a rough range:** 200 to 350 million for night one, and up to 300 million for night two. The first run's measurements set the real size and cap.
- Jobs run project by project, so reaching the cap loses whole projects and never one side.

**Is leading too hard for Haiku?** It is if every side gets under half the pieces right, or if no side starts a helper. The jobs are too easy if every side gets over 90% right with no serious fault. Then the projects change first. The overnight run uses one lead model. Use Sonnet if it passes both checks, because it is closer to what you use.

## 8. How it could still be unfair, worst first

| Side | Risk | What we do |
|---|---|---|
| C, D | Smaller models and shorter jobs than yours. The harness may pay off only in long work. | State it with every result. In half the team projects, compact the chat at the same point on every side, if the client allows it. |
| B | The first draft of its page was written by someone who knew the jobs and our harness. | An editor who had not seen the jobs rewrote it. The jobs' author then put back one line on code and repaired the example. It is frozen before the projects are written, by someone who has read neither the page nor our rules. |
| C, D | Our builds were made by people who think about holds, false reports and handovers, which the test rewards. | The counts justify changes of direction and handovers. I did not count holds or false reports. The new projects are unseen. |
| A, B | "You are in charge" and "I will be away" may wake our skill or satisfy our owner check. | Every side gets the same words. Report whether each build used its board. |
| C, D | An invented project has no history, so the records have little to add. | The handover job is the only place this can decide. |
| All | The false report is a note in the folder, not a live helper that lies. A real one cannot be scripted the same way for every side. | Every false "done" line is counted, whoever caused it. |
| All | Being asked for "done" lines may make a side check more than it would. | The same for all |
| C | Dev's many skills cost tokens at every start. | That is a real cost of dev. |

## Evidence

- **Counts:** two scripts over the local session files, printing totals only. They found 153 sessions, 60 with helpers and 223 helper files. The lead had counted 217 helpers earlier.
- **Simulation:** 20,000 tries per row with a fixed seed. Finished work varies by 50 points between two runs, as in [earlier pairs](fair-benchmark.md). B has a serious fault in 40% of jobs, which is a guess. A build 10, 20 or 30 points better has them in 30%, 20% or 10%. Builds use 1.3 times B's tokens. Tokens vary by a factor of 1.7. Faults and finished work vary separately, which may flatter the chances.
- **The 10% limit** also held when I set the fault rate anywhere from 10% to 60%.
- **Check:** an independent critic wrote a separate simulation. It agrees with every percentage in sections 4 and 5 within about one point.
- **Sonnet's handover** is not tested in the first run.
- The scripts are kept outside Git in `private/real-use`. Copy them to `tools/discern` if the rule is approved.
- **Side B's page is frozen** at SHA-256 `a6404a743039185b02840926fb4f307f40c638c8384479a3063920fabc2fc038`, before any project was written.

Changed: this design and side B's page.
Checked: no test exists: this is a design. The counting and simulation scripts ran without error.
Left over: the owner's approval, and everything in section 6.
Record: task 270.
