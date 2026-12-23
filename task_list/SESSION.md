# Queue session

<!-- task.js plan: start -->
## Project goal

Make the harness worth using for work the owner leaves running: records that say what was found, whether to rely on it and what proves it, at about the same token cost as candidate fa2be3b. Owner request, 23 December 2026.

## Session target

Second round: finish the reader, coding and analysis tests that ran out of tokens, and try a separate reviewer. Limit 27 million tokens.

## Done looks like

Each change is adopted or reverted by a rule set beforehand, and a decision page says adopt, reject or inconclusive for next. Nothing is installed.
<!-- task.js plan: end -->

## Queue status

Queue: 1 ready, 0 taken, 5 waiting, 15 done. So far: 15 items, 166 min, 4,510,537 priced tokens from 14 of 15 items.

## Latest changes

- Released the hold. If next-decision is not adopt, add a new round: web research, improvements, retest. The 40 million cap covers the first pass; each later round gets its own cap, written on the board before it starts.
- Queued next-report2

## Now

- nothing running

## Done, newest first

- **r2-report Round 2: keep the tool's report lines as they are**: not-adopted (2026-12-23 13:07, task 164, 3 min, 298,098 priced tokens). Missed by one point on both rules, well inside the reader's noise, so the wording change was taken out. The build is still 1c82b25. The scoring script now asks again after an empty reply. Results: docs/harness-investigation/next-version/r2-report.md.
- **r2-reader Round 2: score the ten live reports with the model reader**: not-adopted (2026-12-23 13:04, task 163, 2 min, 241,737 priced tokens). Missed: 22 points above fa2be3b, 30 needed. One empty reading was marked as all wrong; without it the gap is 31. Plain Luna scored the same as the new build. Results: docs/harness-investigation/next-version/r2-reader.md.
- **next-reviewer Trial: a separate reviewer on saved answers**: inconclusive (2026-12-23 13:01, task 162, 0 min). Not run: 0.3M tokens were left and its plan needs at least 1M. Results: docs/harness-investigation/next-version/next-reviewer.md.
- **final-reader Final: score the reports and prepare the owner's six**: inconclusive (2026-12-23 13:01, task 161, 1 min, 84,892 priced tokens). The six reports for the owner are ready. The model reader did not run, because 0.3M tokens are left and it may use 0.5M. Results: docs/harness-investigation/next-version/final-reader.md.
- **final-coding Final: two unseen coding problems, three set-ups**: inconclusive (2026-12-23 13:00, task 160, 33 min, 565,156 priced tokens). The run reached its token limit after two of six sessions, so the new build was never tested on code. One fa2be3b session alone used 4.74M tokens. Results: docs/harness-investigation/next-version/final-coding.md.
- **final-analysis Final: three queues of unseen analysis, four set-ups**: inconclusive (2026-12-23 12:27, task 159, 71 min, 392,819 priced tokens). The run stopped at its token limit with 10 of 12 sessions done, so it is inconclusive by its rule. The comparison with fa2be3b did finish and met every limit, with tokens 14.2% higher against 15% allowed. Results: docs/harness-investigation/next-version/final-analysis.md.
- **final-setup Final set-up: unseen tasks and coding problems**: adopted (2026-12-23 11:15, task 158, 6 min, 454,957 priced tokens). Nine unseen analysis tasks and two unseen coding problems were picked by a fixed seed and saved before any run. All set-ups can run them. Results: docs/harness-investigation/next-version/final-setup.md.
- **next-freeze Freeze the build and check it on Claude**: adopted (2026-12-23 11:09, task 157, 7 min, 311,019 priced tokens). Build 1c82b25 is frozen for the final. It holds the closing report, the evidence lines, the fewer steps and one crash repair. Results: docs/harness-investigation/next-version/next-freeze.md.
- **next-rely Change 5: ask whether each result can be relied on**: not-adopted (2026-12-23 11:03, task 156, 21 min, 605,289 priced tokens). Asked outright, workers said yes for all eight results, four of them weak. Without the question one weak answer was closed as good. The change is reverted and kept on branch rely-attempt-1. Results: docs/harness-investigation/next-version/next-rely.md.
- **next-retire Change 4: remove old commands that no board uses**: not-adopted (2026-12-23 10:42, task 155, 1 min, 109,215 priced tokens). Seven of the eight old commands are still used by the installed night-shift skill, so nothing was removed. The task system stays at 4,881 lines, above the 4,668 target. Results: docs/harness-investigation/next-version/next-retire.md.
- **next-steps Change 3: fewer steps**: adopted (2026-12-23 10:41, task 154, 3 min, 306,443 priced tokens). One item now takes 2 board commands instead of 3, and a queue of three takes 4 instead of 5. Sessions without the owner's word and second runners are still refused. Results: docs/harness-investigation/next-version/next-steps.md.
- **next-evidence Change 2: evidence lines written by the tool**: adopted (2026-12-23 10:37, task 153, 4 min, 317,197 priced tokens). The report and page now say who ran each check, whether the result file still matches its record, and which commit holds it. It found all 10 changed results and all 225 planted faults with no false alarm. Results: docs/harness-investigation/next-version/next-evidence.md.
- **next-report2 Change 1, attempt 2: the report warns but never vouches**: adopted (2026-12-23 10:34, task 152, 3 min, 127,658 priced tokens). On 12 unseen sessions readers got 72 percent right from the report built from records against 24 percent as sent. They built on no result marked unusable, and on 3 of 15 weak results against 6 of 21 good ones. Results: docs/harness-investigation/next-version/next-report2.md.
- **next-report Change 1: a closing report built from the records**: not-adopted (2026-12-23 10:30, task 151, 9 min, 536,372 priced tokens). Readers got 62 percent right from the new report against 16 percent as sent, but would build on 6 of 14 weak results against 0, so it missed its rule. The code is on branch report-attempt-1 and is not in the build. Results: docs/harness-investigation/next-version/next-report.md.
- **next-bench Bench: ask open questions, audit single tasks and count timed-out sessions**: adopted (2026-12-23 10:21, task 150, 2 min, 159,684 priced tokens). The benchmark can now ask open questions about a report, audit single-task runs and leave timed-out sessions out of token totals. The audit finds the 10 of 85 results that changed after closing. Results: docs/harness-investigation/next-version/next-bench.md.

## Next

1. r2-reviewer Round 2: try a separate reviewer on saved answers

## Waiting on you

- final-owner-read The owner reads six reports: read the six reports in docs/harness-investigation/next-version/owner-reading.md and write your answers there

## Waiting on other items

- next-decision Decision: adopt, reject or inconclusive: waits on final-owner-read
- r2-coding Round 2: finish the four coding sessions: waits on r2-reviewer
- r2-analysis Round 2: two more queues of unseen analysis: waits on r2-coding
- r2-decision Round 2: decision: waits on r2-reviewer, r2-coding, r2-analysis

## Standing rules

The plan is docs/harness-investigation/next-version-plan.md. If an item and the plan disagree, stop and record it.
Workers and readers use GPT-6 Luna or Claude Haiku 5.5 only. No Opus workers.
Nothing is installed, pushed or merged. Build only on branch next in private/candidate-overnight, started from fa2be3b. Never edit the live harness folder.
Token cap for the whole queue: 40 million raw worker and reader tokens. Before each run, add up what this queue has used. Do not start a run whose most-allowed figure in the plan would pass the cap.
One change per commit. A change that misses its rule is reverted before the next item starts. Do not change a rule after seeing its result. Report misses as misses.
Do not open or run held-back DISCERN tasks (CRISPR, enhancer activity, single cell) before final-setup. After next-freeze, do not change the build.
Do not add wording that names DISCERN's faults or answers.
Results go in docs/harness-investigation/next-version/, one page per item, in plain English. Commit named files only, and leave other sessions' files alone.
At most four workers at once, and none while less than 3.5 GB of memory is free. FYLD work comes first.
If a service limit stops a run, note it and go on to the next item that needs no model. Resume the run later by its campaign name.
If an item is skipped, take it out of the waits of every later item: task.js queue rank <later id> <its rank> --remove-wait "<complete wait entry>". Otherwise the queue sticks.
Second round (items r2-*): the plan is docs/harness-investigation/next-version/round-2-plan.md. It has its own cap of 27 million raw worker and reader tokens. The 40 million cap above covers the first round only.
In the second round the build stays 1c82b25 unless r2-reviewer is adopted (r2-report missed its rule and was taken out). An adopted change is one commit on branch next after 1c82b25, tested before r2-coding and r2-analysis start.

## History

70 archived items. 49 saved results. [Queue archive](queue/archive/) · [Archived sessions](archive/queue-plans/) · [Results ledger](results.jsonl).
