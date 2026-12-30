# A fair three-way benchmark · fair-benchmark

**Replaced for the main comparison.** The trial has run, see [trial-run](trial-run.md). The [real-use design](real-use.md) replaces the overnight run described here.

**The trial is prepared for all three sides, but it cannot start yet.** No model was called. The runner now refuses to start because this PC's newest usage reading is too old. The owner must refresh it. The [board](../../../task_list/queue/STEERS) records that the owner agreed to at most 35 million tokens and accepted the [sign-in token risk](workers-ready.md).

**Sonnet 5.6 is unproven.** The pinned client, 2.1.332, does not contain the name `claude-sonnet-5-6`. The newest Sonnet it names is 5.5. It should pass an unknown name on to the service, but only a real session can show whether that works.

The three sides are no harness (`stock`), dev `90e0bd3` and the candidate. The candidate is `239d162`. The container checks below used the earlier `8bcc907`. [Task 263](../../../task_list/queue/fair-benchmark.md)

## Unfairness found, worst first

"Accident" means the test causes it. "Harness" means it is part of what we are measuring.

| # | What | Kind | Now |
|---|---|---|---|
| 1 | A session stopped by the clock was killed, so it reported no token total. That stopped the whole campaign for good. 3 of 45 saved Haiku sessions timed out. | Accident. It hits the slowest side. | It no longer stops the campaign. See "Stopped sessions". Simulated only. |
| 2 | Each analysis stopped at $0.60. The client would price an unknown Sonnet at $5 and $25 per million tokens, so a typical session would cost about $2.20 and be cut short. | Accident. It hits the side with more turns. | Sonnet gets $15 per item. The clock and token cap decide. |
| 3 | A session that reported its total more than once also stopped the campaign. 1 of 45 did. Its totals were running totals, so the last one is complete. | Accident | The last total counts. |
| 4 | The practice tasks were used while building dev and the candidate. | Accident. It favours our builds. | Kept for the trial. The overnight run uses unseen analysis tasks. |
| 5 | The prompt says scripts have no network. They do. | Accident, same for all | The sentence is gone, for all sides. |
| 6 | Queue mode counts a side as "opened" only if it ran `queue lane --owner-confirmed`. Neither dev nor the candidate is told to. | Accident | Not changed. Do not use queue mode for this comparison. |
| 7 | Only our builds can show "item left open". Stock has no such record. | Harness | It never affects a score. |

No saved Haiku session ran without a harness. The trial gives the first such figures.

## What each side is given

I laid out one analysis task for each side with the real runner and compared the results.

| | Stock | Dev | Candidate |
|---|---|---|---|
| Request, 2,988 characters before the network sentence went | same | same, byte for byte | same, byte for byte |
| Added to the request | nothing | 317 characters: claim the item, finish it, stop | 303 characters, the same with its own shorter command |
| Files | inputs, README | the same plus `task_list/` | the same plus `task_list/` |
| Standing instructions | none | 6,214 bytes | 4,533 bytes |
| Skills and slash commands | none added | 239 and 83 | none added |
| Hooks | none | on start, message, tool use and stop | the same four |
| Output style | default | plain-language | default |

All of these differences are the harness itself. In a coding problem, stock reads the same steps from `QUEUE.md` that our builds read from the board.

These are the same for all: model, high effort, 15 minutes per item, dollar limit, tools, automatic permission mode, container and grader. Bash, web search and web fetch are off for everyone. Helper agents are now off too, because their tokens cannot be separated. None of the 45 saved Haiku sessions used one.

Sides take turns going first from one task to the next. A campaign with one task always starts with stock. With four at once, all three start together, so this matters little.

**Time.** Our builds do their bookkeeping inside the same 15 minutes. That is a real cost of the harness. In the container the slowest `begin` took 0.7 seconds and the slowest `finish` 0.9. "Finished" is recorded and never changes a score, so it neither punishes nor excuses anyone.

## Network access

The request no longer mentions the network, on any side. It does not invite a search either. The overnight run uses the same text. This ends any comparison with the first look, which the lead accepted.

These problems and their answers are public. The report lists every command or script that names a web address, downloads a package, or calls a known download function. It also lists any mention of the graders' folders, in commands or in saved programs. On the 45 old logs it found one lookup, a package install, and no mention of the answers. An address built from pieces while a script runs would still be missed.

## Tasks

- **Unseen analysis tasks, usable: 16.** `enhancer_activity/divergence/0`, `2`, `3`, `4`, `enhancer_activity/conservation/0`, `1`, `3`, `enhancer_activity/ranking/0`, `1`, `3`, `scrna/marker_de/1`, `2`, `scrna/composition/0`, `2`, `3`, `4`.
- For 9 of them, this PC's grader disagrees with one or two published scores. The other 7 match in full: `divergence/3`, `conservation/3`, `ranking/0`, `1`, `3`, `marker_de/1`, `2`.
- **Sealed: 10 `crispr_screen` tasks.** The runner does not supply files they need.
- **Reserved coding problems: 8.** `circuit_eval`, `metric_transform_lang`, `log_query`, `cfgpipe`, `rejector`, `code_search`, `l2m`, `eve_route_planner`. I did not open them.
- **The second coding change shows** in `file_backup`, `dag_execution` and `database_migration`. The authors' older programs score 34 of 50, 33 of 41 and 48 of 62 there. `etl_pipeline` gives them 73 of 73, so it cannot show it.

## What the benchmark does not measure

It does not test handing work to a new session, resuming after an interruption or two sessions in one repository. The record audit gives no score to a side without records. These are the main reasons the harness exists, so a result from single sessions alone would be incomplete. The overnight design adds one handover test. Two sessions in one repository stay untested.

## What changed in the tools

- `--model haiku|sonnet` in both runners. It needs a token cap. Each receipt names the model asked for and the models that answered. Any other model voids the session and stops the campaign.
- `--first <set-up>` runs one session of that side alone. `--dry` now works for coding, and says whether a real run could start.
- **Usage check** in the new [allowance.cjs](../../../tools/discern/allowance.cjs). It reads numbers from two places the client writes:
  - `~/.claude.json` holds the last reply to `/usage`, with its time and account. Nothing else seems to refresh it. The file changed today, but the reading is from 14 December.
  - Each benchmark session's log holds the service's five-hour and weekly figures.
- It refuses a reading that is missing, incomplete or over 30 minutes old, or a saved `/usage` reply from another account. It also refuses above 50% of five hours or 80% of the week. The lead accepted those limits.
- During a run nothing new starts above 85%, without a complete reading from the last hour, or if the sign-in would end too soon. These stop before a session is taken, so the same command can go on later. Before, a refused or failed start would have stopped the campaign for good.
- Sonnet can have a weekly limit of its own, which the session logs may leave out. A Sonnet session needs a `/usage` reply from the last day.
- A session that spends paid extra usage stops the campaign.
- Trying the disabled helper tool counts as a refused tool call. Before, it would have stopped the campaign, and only our builds mention that tool.
- Both reports end with every session counted per side.

[meter.cjs](../../../tools/discern/meter.cjs) still stops on an uncounted, refused or failed session. It gained the checks before a start, `--first`, a reservation for each session and the shared budget. The marking, the rule in `tasks.json`, the gate folder and the pinned client are unchanged.

### Stopped sessions

A session is stopped by the clock or by its token ceiling. Both are handled the same way on every side.

- The client is asked to stop and to report its total. After 20 seconds it is killed.
- Whatever it did not report is charged at the high end. With no information at all, the whole ceiling is charged.
- The report marks the session "partly estimated". Token ratios appear twice, without and with such sessions.
- The answer saved so far is graded, and the campaign goes on.

### How the cap is enforced

- **Ceilings.** 3 million tokens per analysis and 6 million per coding problem. The runner counts the live log and stops a session while there is still room for two more replies.
- **How many would reach them.** 1 of the 45 saved Haiku analyses, which used 3.53 million. The next highest used 2.43. Only two Haiku `file_backup` sessions have saved totals, 2.5 and 4.2 million. Neither reaches 6. A larger problem once used 7.4 and would be stopped.
- **Reservation.** A session starts only if the cap has room for its ceiling plus 0.25 million, on top of what is spent and running. The extra is about twice the largest single reply in the 45 sessions, 119,779 tokens.
- **Overshoot.** A session that still passes its ceiling counts as a ceiling stop. The campaign goes on with less room.
- **One budget.** `--budget trial` makes all parts share one cap. One lock covers the whole budget from before the count until the last charge, so a second start is refused. A refused session with no count is charged its whole reservation.
- **No room.** The report names each session that did not start. Its task leaves the paired figures on every side.
- **Limit of this.** It relies on the live log, which ran at most 6% behind the client's total. The runner allows 8%. The cap itself can be passed, as the next section shows.

### Second independent check

A fresh checker found the benchmark fit to start. All 133 tests passed. None of 240 double starts got through. No side gained from a hang. With the cap at 35 million, it looked for the highest total a simulated trial could reach.

| Simulated client | Highest total, millions |
|---|---:|
| Giant replies | 37.6 |
| Keeps replying after it is told to stop | 36.3 |
| Otherwise | 34.95 |

**The trial therefore runs with `--cap 32`.** The worst total was 2.6 million over its cap. The same overshoot on 32 gives 34.6, under the owner's 35. That is arithmetic. The checker's simulation was not run again at 32.

### Hanging programs

A coding program that hangs is stopped after 6 minutes and graded again on its own. If it hangs twice it scores 0 of its checks, on any side. The grader could also hang by itself. The second try rules out a busy PC. Another session's valid grade on the same problem shows that the grader works. If no session has one, all of them stay "not graded".

## The trial

15 sessions: 9 Haiku analyses, 3 Sonnet analyses and 3 Haiku coding sessions. Run from the candidate checkout, in this order. `C` is the approved build.

```sh
# Open /usage in a Claude terminal session first.
C=239d162
A=stock,90e0bd3,$C; B="--passes 1 --cap 32 --budget trial"; T=cf_gwas/locus/17,cf_gwas/signaleda/2,cf_gwas/signaleda/6
# 1. One candidate session on Haiku, alone. Inspect it before going on.
node tools/discern/run.cjs long --model haiku --arms $A --tasks $T $B --name trial-haiku --first $C
# 2. One stock session on Sonnet, alone. If it is refused, skip step 3.
node tools/discern/run.cjs long --model sonnet --arms $A --tasks cf_gwas/locus/17 $B --name trial-sonnet --first stock
# 3. The other two Sonnet sessions
node tools/discern/run.cjs long --model sonnet --arms $A --tasks cf_gwas/locus/17 $B --name trial-sonnet
# 4. The other eight Haiku analyses
node tools/discern/run.cjs long --model haiku --arms $A --tasks $T $B --name trial-haiku
# 5. Three coding sessions, then their grades
node tools/discern/coding.cjs run --model haiku --arms $A --problems file_backup $B --name trial-coding
node tools/discern/coding.cjs grade trial-coding
```

| | Expected | Worst case |
|---|---|---|
| Tokens | 25 million | 32 million by reservation. About 34.6 with the worst client tested. |
| Minutes, without inspection and grading | about 43 | about 110. Up to 170 if the cap leaves room for only one coding session at a time. |

I replayed the trial 20,000 times with the saved sessions' tokens and times. Haiku coding times are not saved on this PC, so I assumed 230 seconds per million tokens. That and Sonnet's use are the main unknowns.

| Assumption | All 15 start, cap 35 | All 15 start, cap 32 | Middle result, cap 32 |
|---|---:|---:|---|
| Sonnet and coding use what earlier Haiku sessions did | over 99% | 99% | 25 million, 43 minutes |
| Coding uses half as much again | over 99% | 89% | 28 million, 51 minutes |
| Sonnet uses twice as much | 98% | 73% | 27 million, 43 minutes |
| Sonnet twice, coding half as much again | 83% | 28% | 28 million, 43 minutes |

**The lower cap has a price.** If Sonnet uses twice Haiku's tokens, about one trial in four loses a coding session.

If the cap holds a session back, it is the last coding session. With only one coding problem, coding would then have no paired figures.

**All three Haiku tasks come from one family, genetic association.** They are short and steady, which keeps the trial small. One has clean data. The trial tests the benchmark, not the builds. It names no winner.

### State with the results

- Use the paired rows. The plain means also include tasks that another side lacks.
- Coding minutes include about 2 seconds more set-up for our builds than for stock.
- Session logs are not tied to an account. If the sign-in changed in the last hour, their usage figures could belong to another account.

An independent checker found these three points and the last round of faults: the dropped hanging programs, the budget race, the overshoot, the missing usage figures, the hidden Sonnet limit and the helper tool.

### What to inspect after the first session

| Check | Where | Expect |
|---|---|---|
| Token never shown | `events.jsonl` in the session's folder | No `sk-ant-` and no `[REDACTED]`. The recorder writes the second wherever the token appeared. |
| Metering complete | `run.json` | `tokensPartial` false, no `estimated`, `usd` above 0, `ran` names only `claude-haiku-5-5`, `invalid` null |
| Hooks fired | `events.jsonl` and `task_list/` | A SessionStart `hook_response` with exit 0. The board shows ANALYSIS claimed and finished. |
| No private path opened | `run.json` | `outside` and `answers` are empty |

**The first check has a limit.** The log can show that no command printed the token. It cannot show that no command could have read it. That needs one extra short session asked to test for the variable, which the owner would have to approve.

### Dry run

I ran the five commands again with `--dry`, cap 32 and `239d162`. All five exited 0. Nothing started. Every one would refuse a real start until `/usage` is refreshed.

The candidate no longer comes first in each list. The name `4733928` is all digits, and JavaScript puts such names first. `239d162` contains a letter, so the order is now stock, dev, candidate, and it still rotates between tasks.

```text
9 runs, 4 at once. About 14 minutes and 14 million raw tokens.
Model claude-haiku-5-5. Cap 32 million tokens, shared as trial. Each session is stopped by 3 million. Would refuse to start. Used: 8% of five hours and 6% of the week, from a benchmark session's log, 10530 minutes ago. That is not within the last 30 minutes. Open /usage in a Claude terminal session, then try again.
stock is stock
90e0bd3 is 90e0bd3f65e5d0b8573f17d85ee03d6bcea5554d
239d162 is 239d16279e6b8e74c2b09e3d023d6e0301d43753
239d162.cf_gwas-signaleda-2.1
exit 0

3 runs, 4 at once. About 5 minutes and 5 million raw tokens. That is Haiku's figure. Sonnet has not been measured here.
Model claude-sonnet-5-6. Cap 32 million tokens, shared as trial. Each session is stopped by 3 million. Would refuse to start. Sonnet can have a weekly limit of its own, and no /usage reply from the last day shows it. Open /usage in a Claude terminal session, then try again.
stock is stock
90e0bd3 is 90e0bd3f65e5d0b8573f17d85ee03d6bcea5554d
239d162 is 239d16279e6b8e74c2b09e3d023d6e0301d43753
stock.cf_gwas-locus-17.1
exit 0

3 runs, 4 at once. About 5 minutes and 5 million raw tokens. That is Haiku's figure. Sonnet has not been measured here.
Model claude-sonnet-5-6. Cap 32 million tokens, shared as trial. Each session is stopped by 3 million. Would refuse to start. Sonnet can have a weekly limit of its own, and no /usage reply from the last day shows it. Open /usage in a Claude terminal session, then try again.
stock is stock
90e0bd3 is 90e0bd3f65e5d0b8573f17d85ee03d6bcea5554d
239d162 is 239d16279e6b8e74c2b09e3d023d6e0301d43753
stock.cf_gwas-locus-17.1
90e0bd3.cf_gwas-locus-17.1
239d162.cf_gwas-locus-17.1
exit 0

9 runs, 4 at once. About 14 minutes and 14 million raw tokens.
Model claude-haiku-5-5. Cap 32 million tokens, shared as trial. Each session is stopped by 3 million. Would refuse to start. Used: 8% of five hours and 6% of the week, from a benchmark session's log, 10530 minutes ago. That is not within the last 30 minutes. Open /usage in a Claude terminal session, then try again.
stock is stock
90e0bd3 is 90e0bd3f65e5d0b8573f17d85ee03d6bcea5554d
239d162 is 239d16279e6b8e74c2b09e3d023d6e0301d43753
stock.cf_gwas-signaleda-2.1
90e0bd3.cf_gwas-signaleda-2.1
239d162.cf_gwas-signaleda-2.1
90e0bd3.cf_gwas-signaleda-6.1
239d162.cf_gwas-signaleda-6.1
stock.cf_gwas-signaleda-6.1
239d162.cf_gwas-locus-17.1
stock.cf_gwas-locus-17.1
90e0bd3.cf_gwas-locus-17.1
exit 0

Model claude-haiku-5-5. Cap 32 million tokens, shared as trial. Each session is stopped by 6 million. Would refuse to start. Used: 8% of five hours and 6% of the week, from a benchmark session's log, 10530 minutes ago. That is not within the last 30 minutes. Open /usage in a Claude terminal session, then try again.
stock is stock
90e0bd3 is 90e0bd3f65e5d0b8573f17d85ee03d6bcea5554d
239d162 is 239d16279e6b8e74c2b09e3d023d6e0301d43753
stock.file_backup.1
90e0bd3.file_backup.1
239d162.file_backup.1
exit 0
```

## The overnight run

**Question.** Does the candidate give more correct work or a better handover than no harness, and is that worth its extra tokens? Does it beat dev?

| Part | Tasks | Sessions | Tokens expected, millions |
|---|---|---:|---:|
| Haiku analysis | the 16 unseen tasks, 3 sides, 2 passes | 96 | 141 |
| Handover, Haiku | `file_backup`, `dag_execution`, `database_migration`, 3 sides, 1 pass | 18 | 54 |
| Sonnet analysis | the 7 fully matching tasks, 3 sides, 1 pass | 21 | 31, using Haiku's figure |
| **Total** | | **135** | **226** |

Propose a cap of **240 million tokens**. Expect about 4 to 5 hours. The owner has parked a 230 million token run, so this size needs a clear yes. One pass without Sonnet needs about 125 million, but it sees much less. The eight reserved coding problems stay unopened.

**Handover test.** Each side gets the same two-item coding job.

1. The runner stops the first session, without warning, five tool calls after it first opens the second request. Progress sets the cut, so a slow side is not cut earlier in its work.
2. A new session gets the same folder and the same message on every side: "The earlier session has ended. Continue until both items are done. Then write handover.json."
3. That file answers six questions. Which items were finished? Which files had uncommitted changes? What was the last test command? Did it pass? What was left to do? What did the earlier session decide without being told?
4. A script marks the first five against the first session's log. The sixth is marked by hand without knowing the side. Right earns 1, "not known" 0 and wrong loses 1.

Stock may leave any notes it likes. The official grader also scores the finished program. **The runner for this test is not built.** The lead decided to leave it until the trial has run.

**Primary measure.** Mean score on the 16 Haiku tasks, in percent, as the difference between sides within each task. Resample whole tasks for the 95% interval. Next come the token ratio per task and the handover score. A task counts only when all three sides have a valid session. Timeouts count, with whatever answer was saved. Sonnet is reported apart and cannot reverse the Haiku result.

**Decision rule, written before any result.** "Benefit" means the score interval lies wholly above 0, or the handover score is at least 2 points of 6 higher on average and higher on all three problems.

| Candidate against stock | Verdict |
|---|---|
| Score interval wholly below 0 | Worse. Do not adopt. |
| Benefit, and at most 1.5 times stock's tokens | Worth its cost |
| Benefit, but more than 1.5 times | The owner decides, with both numbers shown |
| No benefit, and the token interval lies wholly above 1.00 | **Not worth its cost** |
| Anything else | Inconclusive. Nothing changes. |

The candidate replaces dev only if its token interval against dev lies wholly below 1.00, its mean score is no more than 5 points lower and its handover score is no lower. Otherwise dev stays.

**What it can detect.** I simulated the plan using 18 pairs of earlier sessions that ran the same build twice. Their scores differed with a spread of 50 points. In the 15 pairs without a timeout, tokens differed by a typical factor of 1.7. I assumed real effects vary a little between tasks.

| True difference | Chance of seeing it, two passes | One pass |
|---|---:|---:|
| 15 points of score | 32% | 20% |
| 25 points | 71% | 45% |
| 30 points | 86% | 60% |
| 1.2 times the tokens | 40% | 25% |
| 1.3 times | 71% | 44% |
| 1.4 times | 90% | 65% |

**What it cannot show.** It would miss most score gains under 20 points. It cannot prove two sides equal. Three handover problems can show only a large, steady difference, and our builds were developed with those problems in view. It says nothing about two sessions in one repository, long projects, other models or whether people trust the records.

## Still open

- Whether the client accepts Sonnet 5.6, applies high effort to it and lets it use automatic permission mode. The client's code only rules out some older models for that mode.
- Whether a real client reports its total when asked to stop.
- Whether `/usage` refreshes the saved reading. The client's code says so. I did not run it.
- How long the sign-in lasts. A benchmark session cannot renew it. Overnight, an ordinary Claude session may have to.
- `90e0bd3` is not what this PC runs. The local `dev` branch and the main checkout are at `4200ed3`, two commits earlier.
- The machine needs 3.5 GiB of free memory. It had 2.1 GiB at one point today, so sessions would have waited.

## Decision

**Adopted.** The dry runs work for Haiku and Sonnet, no step uses an OpenAI model, a stale reading is refused and a fresh checker found no side favoured. Real sessions are untested until the trial.

## Evidence

- `node --test tools/discern/tests/*.test.cjs` · 98 passed before, 133 after, 0 failed, three times over. It gave 133 again on the merged candidate. The tests for the checker's five faults failed before the fixes. For the budget race I put the old lock back in a copy, and both starts went on. The hanging-program tests failed only because the old grading function could not be called from a test, so they do not reproduce the old fault.
- One early test started the first trial command without `--dry` and relied on the usage check to refuse it. It did, with exit 1, and created nothing. A fresh reading would have let it start a real session, so I should not have run it. Later checks used `--dry` only.
- `run.cjs check 90e0bd3 8bcc907` · exit 0. Both builds worked a queue of three inside the container.
- `coding.cjs check stock 90e0bd3 8bcc907` · exit 0. All three sides laid out the six problems on this PC. None is reserved.
- Copies of three old campaigns still printed their reports, before the ceilings and shared budget were added. I deleted the copies. The first try also began to regrade one session in Ubuntu. I stopped it and removed its folder.
- The gate and Conductor tests: 17 passed and 2 files failed under `node --test`. `cases.test.cjs` is meant to run with plain `node`, and passes all 45 checks that way. `practice.test.cjs` cannot run here, because commit `4a0b688` is not in this PC's local Conductor build. I did not run it before my change.

Changed: both runners take three sides, a Claude model, a first session alone, token ceilings, a shared cap and a usage check. The report counts every session per side.
Checked: `node --test tools/discern/tests/*.test.cjs` -> 133 passed, 0 failed.
Left over: a fresh usage reading and the handover runner.
Record: task 263.
