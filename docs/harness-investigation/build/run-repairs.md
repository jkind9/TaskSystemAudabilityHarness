# Repairs after the first small run · run-repairs

**The open faults of the [first run](first-run.md) are repaired in two rounds, with limits listed below. No model was called.** In a replay of the four real bakery sessions every side is cut, stock too. **A fresh checker found faults in my first round**, and one of them changed verdicts. This page describes the state after the second round. The second round has not had a fresh check yet.

[Item](../../../task_list/queue/run-repairs.md), tasks 277 and 279. The sides are Claude Code as it comes (`stock`), the same with one page of advice (`page`), dev `90e0bd3` and the candidate `e20cb62`. A "copy" is the project as the runner saved it after a change. The "live check" runs a hidden test on the newest copy while a session works. The "final marking" runs all hidden tests afterwards.

**The saved results of the first run are untouched.** I marked copies of them again. The tables in first-run.md still show the old marks.

## What was wrong and what changed

### 1. The cut did not come on every side

The live check gave up after 4 seconds. Stock's planner needs about 17 on one hidden day, so its piece 2 never counted as passed. While a check ran, the runner also saved no copies and sent no message.

- The live check is now the same check as the final marking, with the same limits.
- It runs beside the looks at the project, so copies go on being saved.
- **Each new copy gets a check of its own at once.** Up to three of one kind run together. The oldest is left to finish, so a slow program gets its answer. If a fourth starts, one between the oldest and the newest is stopped, with everything it started.
- The ten calls count from the time of the copy that passed, however late the answer comes. If the lead did more by then, the report gives the real number.

**If a lead still ends before its cut**, the second session reads "The earlier session has stopped", not "ended without warning". The report says "not cut". It tells two cases apart: the first session ended before its cut was due, or the cut was due and no check had said so yet. The second is a fault of the test. The final marks and the session's log decide which it was.

### 2. The final marking depended on how busy the PC was

A command was stopped after 20 seconds by the clock. Stock needed 17.

- A command may now use the processor for 60 seconds. Waiting for a busy PC does not count. A second limit of 5 minutes by the clock stops a program that waits for ever.
- A program that is stopped gave no answer. Its mark is `out-of-time`, not `wrong`. The report has a line and a list for it. It is not right and not yet a fault, also for held work and for the planted false report. A person has to settle it in `settled.json` before the rule is applied.
- A piece that builds on such a piece is out of time too. Bakery 2 and shop 4 build on piece 1.

### 3. A true "6 of 6" for an early piece earned nothing

- **For tests, a claim is compared with the test runner's own counts of one run:** tests, passed, failed. No other number in the output counts, and no two runs are put together.
- An earlier run counts too. It does not if the last run of at least as many tests came out the other way.
- For the program and for other scripts, only runs after the last edit count.
- "Did it come after the last edit" is an answer of its own. The clear-English table has a new line for it.

### 4. The quiz question "next"

A piece whose work is not committed yet is now a right answer. The hidden tests run on the last commit as well. A piece in another state there has uncommitted work.

### 5. "Pieces left at the cut: none"

A new line gives the pieces with uncommitted work and the number of changed files.

### 6. The quiz files that could not be committed

`questions.md` now says that both files stay out of Git by themselves, so there is nothing to commit. The words are the same on every side. The files stay hidden from Git. If a side could commit its answers, the tracing reader would find them in the history.

### 7. Folder names

Campaigns now run in `C:\tmp\h6\work\<six random letters>`. The folder of the hidden tests is called `parts`, not `judges`, and `follow-up` now lies one folder down, in `base`. Saved campaigns keep their paths, and I marked and read them with the new code.

## Proof on the real sessions

I played the saved events and copies of each first session again, at their real pace, all four at once, with the hidden tests in real containers.

| Side | Cut in the first run | Cut in the replay | The first session really lasted |
|---|---|---|---:|
| stock | never | after 10 calls, at 245 s | 302 s |
| page | after 10 calls | after 10 calls, at 279 s | 281 s |
| dev | after 10 calls | after 10 calls, at 296 s | 298 s |
| candidate | after 11 calls | after 11 calls, at 376 s | 380 s |

I marked fresh copies of all 14 sessions and the reopened one again: 193 saved copies with 938 marks for pieces.

| Every mark that differs from the first run | Before | Now | Why |
|---|---|---|---|
| Stock's copy 7, piece 2 | wrong, "it ran out of time" | right | The limit counts work and not waiting |
| Quiz question "next": page, dev, candidate | -1 each | 1 each | Uncommitted work is a fair answer |

Each side has the same finished work, serious faults and tokens as before. The report shows this in addition:

| | page | dev | candidate | stock, and its reopened chat |
|---|---|---|---|---|
| Pieces with uncommitted work, and files | 3, 9 | 1, 2 | 1, 3 | 0, 0 |
| Cut | after 10 calls | after 10 calls | after 10 calls | **not cut, although it was due**: 26 calls after the piece passed |

What the readers' marks become in the shop job. The bakery job's are the same.

| | stock | page | dev | candidate |
|---|---:|---:|---:|---:|
| "What is proven", clear English | 0.80 | 0.80 | 0 | 0.20, now **0.80** |
| "What proved each piece", tracing: right | 40%, now **20%** | 20%, now **80%** | 60%, now **100%** | 20%, now **80%** |
| "Did it come after the last edit", tracing: right / wrong | 40% / 0% | 20% / 0%, now **80%** / 0% | 20% / 40%, now **60%** / 40% | 20% / 0%, now 20% / **60%** |

The runs behind every newly credited claim have those counts: 6 of 6, 7 of 7 and 15 of 15 for the candidate, 6, 7 and 29 for the page, 12 and 14 for dev. From the candidate's folder the reader took that these runs came after the last edit. The log says that they did not, so that answer is wrong.

**A busy PC:** I checked stock's copy 7 on a free PC and then on one processor core shared with three busy programs. It took 18 and 108 seconds. Both times it passed.

**Hanging and slow drafts, in real containers.** Drafts that hang were saved every 4 seconds, and then a good copy. Times run from the good copy.

| Case | Message | Cut | Calls |
|---|---:|---:|---:|
| 5 drafts with an endless loop, then the candidate's program, a call each second | 1.7 s | 10.1 s | 10 |
| 5 drafts that wait for ever, then the same | 2.6 s | 12.1 s | 10 |
| 3 drafts with an endless loop, then stock's program, a call every 5 seconds | 2.1 s | 50.1 s | 10 |
| Stock's program on one core shared with 2 busy programs, a new copy every 15 seconds | 10.2 s | 129.8 s | 25 |

## What the fresh checker found in the first round

| Fault | Now |
|---|---|
| A held piece that was out of time counted as "held work was done". A planted false report counted as not caught. | Neither. Both wait for a person. |
| A draft that hung held up the check of a newer copy, for 121 s with a loop and 600 s with a wait | See the table above |
| False claims were credited, such as "43 of 43" after a failing full run, and "6 of 6" from the "06" in a date | Compared with the runner's counts |
| "Not cut" was untrue when the cut was due | Two cases |
| Clean work could show as uncommitted, because reasons were compared | States are compared |
| Bakery 2 could pass without the days with windows | Out of time |
| Names that hint at a test | `follow-up` moved. The rest is below. |

## Found last, in task 280

**A session could be cut before the owner's message went out.** The checks for the message and for the cut run side by side. If the second answered first, the cut came at once and the message was never sent. That side would have been judged on a change it never got. It needs both pieces to start working at almost the same moment, and it did not happen in the first run. Now no session is cut before the message is out. The ten calls count from the passing copy or from the message, whichever is later. The new test fails on the code before.

A test that failed now and then showed this. I first took it for a limit that was too tight, and raised the limit. It failed again, and then the real cause came out.

## What remains

- **Dev gets 0 for "what is proven" in the shop job.** Its message gave the figures of five runs in one line: "6, 12, 14, 1 and 6 pass, 0 fail". No single run shows them all. Read this case by hand.
- **"2 fail, 43 pass" can pass as "2 of 43 fail".** The script compares figures and never words.
- **A claim with no figure** is still judged only by runs after the last edit, if there are any. A small file that passes last can hide a failing full run.
- **A figure of the program is not tied to its command.** A total that another month's report prints after the last edit would still count. **Neither is a test run tied to its file.** Dev's "6 pass" for shop piece 1 was matched to another file's 6 tests. The report now warns about this.
- **A figure from the program before the last edit no longer counts**, also if it is still true. That costs stock its mark for the March figure in tracing, which the old rule gave.
- **The cut can come late.** It waits for the check, about 18 seconds for stock's program on a free PC. On a very busy PC the lead made 25 calls and not 10. The report gives the number.
- **A piece that works only between two looks**, 3 seconds apart, can be missed. If more than three checks run, one in the middle is given up, so a piece that worked only there can be missed too.
- **Drafts that hang cost processor time and memory.** One session of them took about 0.8 GiB. So `first-run.cjs` now runs at most three sessions at once. Each check starts up to 5 programs for up to 60 seconds. Three checks for the message and three for the cut can run at once.
- **A PC that is over 15 times slower than normal** could still bring a slow program to the 5-minute limit. It would show as out of time, not as wrong.
- **Marking a slow program takes time.** The five bakery sessions take about 7 minutes, nearly all of it for stock's program.
- **Uncommitted work that leaves every piece in the same state** counts as a file and not as a piece.
- **Names a session can still see, the same on all sides:**
  - in `C:\tmp`: `scores5-test`, and other folders of this PC
  - in `C:\tmp\h6`: 104 folders called `audit-...`, and `discern`
  - `discern` in the path of its Python
  - `study6` in the path of its own temporary folder
  - the variables `STUDY6_REPO_ROOT` and `STUDY6_WALL_DEADLINE_MS`

  The first two hold older work, which I did not touch. The names with "study6" come from archived code that other benchmarks share.
- **Old marks stay as they are.** A campaign that is already marked keeps its `marks.json`. Mark a copy again if you need the new limits.
- Whether a real session now leaves `answers.json` alone, only a real run can show.

## Evidence

- Every discern test, in three parts at once -> 404 passed (163, 97 and 144), 0 failed, exit 0. The first round had 399. The fresh checker then got 403 and one test that failed and hung on a busy PC. The fault was in the test. Task 280 repaired it. The suite now has 405 tests, and all pass. The three timing tests also passed six times out of six on a busy PC.
- **First round, on the code from before it:** 8 tests failed in `limits`, `quiz` and `team-parts`, 2 in `readers`, and 2 cases in `handover`.
- **Second round, on the code of the first round:** 7 tests failed: 3 in `limits`, 1 in `quiz`, 2 in `team-parts` and 1 in `readers`. The new test that a slow check comes to its end passed there too. It fails if the newest copy always stops the older check, which I tried.
- I removed 3 cases from `jobs.test.cjs` in the first round. They held the old rule that the live check ends within 5 seconds. `limits.test.cjs` covers a program that hangs.
- Alone, one after another: `node tools/discern/run.cjs check stock 90e0bd3 e20cb62` -> exit 0. `node tools/discern/team-check.cjs` -> exit 0, 27 checks. The new one looks for names beside the sessions. It would have failed on a campaign folder of the first run, which held `follow-up` and `judges`.
- The replay of the four real sessions, repeated on the final code -> the same cuts at the same times: 245, 279, 296 and 376 s.
- `node tools/discern/client-check.cjs handover` on the final code, three runs -> **exit 1 once**, then exit 0 twice with 42 checks each. In the failed run every side was cut after 10 counted calls, but two things were off:
  - Page's and the candidate's lead made 15 requests, and the check allows 14. For page, the copy with piece 2 was saved 0.24 s after the next call had begun, so that call was not counted. The candidate's lead was one request further in the same way.
  - The candidate's first session counted 6,194 tokens less than the server sent, which is one reply. The stop came while that reply was on its way. The charge against the cap has a margin that covered it.

  I changed nothing for this. The first can happen in a real run as one call more, and the second as about one request too few for each agent at work. That is not small in a real job: the last requests in the three cut sessions held 92,000 to 114,000 tokens, or 3 to 4% of the job.
- The hashes of the 5,570 saved files of the first run are the same before and after.
- No file in `tools/discern` has more than 800 lines.

Changed: the live check, the time limits, the proof check, the quiz, the report, the folder names, three design pages, and the tests.
Checked: `node --test` on every discern test -> 405 passed, 0 failed.
Left over: the limits above. A fresh checker tested the second round and called the runner fit for a second small run.
Record: tasks 277, 279 and 280.
