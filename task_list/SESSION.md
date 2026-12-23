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

Queue: 0 ready, 0 taken, 4 waiting, 2 done. So far: 2 items, 66 min, 1,904,559 priced tokens.

## Latest changes

- Released the hold. If next-decision is not adopt, add a new round: web research, improvements, retest. The 40 million cap covers the first pass; each later round gets its own cap, written on the board before it starts.

## Now

- nothing running

## Done, newest first

- **r2-coding Round 2: finish the four coding sessions**: inconclusive (2026-12-23 14:13, task 166, 51 min, 1,720,479 priced tokens). All six sessions finished, but the new build's sith program could not be graded, probably because it hangs on a check. On the other problem it passed 6 of 19 checks, plain Luna 6 and fa2be3b 4. Results: docs/harness-investigation/next-version/r2-coding.md.
- **r2-reviewer Round 2: try a separate reviewer on saved answers**: not-adopted (2026-12-23 13:23, task 165, 15 min, 184,080 priced tokens). Missed: 5 of 12 weak answers flagged, 7 needed, and 4 of 12 good ones flagged, 2 allowed. The idea is dropped and the build stays 1c82b25. Results: docs/harness-investigation/next-version/r2-reviewer.md.

## Next

- nothing ready

## Waiting on you

- Queue paused: Owner, 23 December: change focus now from correctness to language, code style, long term orchestration and auditability. The running coding test may finish; r2-analysis does not start..
- final-owner-read The owner reads six reports: read the six reports in docs/harness-investigation/next-version/owner-reading.md and write your answers there

## Waiting on other items

- nothing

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

85 archived items. 64 saved results. [Queue archive](queue/archive/) · [Archived sessions](archive/queue-plans/) · [Results ledger](results.jsonl).
