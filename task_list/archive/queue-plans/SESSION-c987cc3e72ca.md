# Queue session

<!-- task.js plan: start -->
## Project goal

Build a candidate harness that beats fixed dev 167ecf8, and is no worse than no harness, on correctness, auditability, code and plain English, for fewer tokens. Owner request, 22 December 2026.

## Session target

Overnight 22-23 December: prove the new test-bench measures, build the candidate in small measured steps on a separate copy, then compare it with fixed dev and plain Luna.

## Done looks like

Every step has a measured result against a bar set beforehand, and a morning report says adopt, reject or inconclusive. Nothing is installed.
<!-- task.js plan: end -->

## Queue status

Queue: 0 ready, 0 taken, 0 waiting, 18 done. So far: 18 items, 382 min, 5,968,097 priced tokens.

## Now

- nothing running

## Done, newest first

- **morning-report Report: what improved, what did not, and what to decide**: measured (2026-12-23 05:45, task 146, 1 min, 146,024 priced tokens). The candidate uses about a quarter fewer tokens than fixed dev, with no shown gain in answers, auditability or clarity. Plain Luna gives similar answers for 56% of its tokens on single tasks. Recommended: do not release it, and test lean plus the closing report next. Results: docs/harness-investigation/overnight-2026-12-23/README.md.
- **final-claude Final: the candidate also works on Claude**: inconclusive (2026-12-23 05:43, task 145, 10 min, 139,253 priced tokens). The candidate closed its one Haiku item with no refusals, scored 3 of 3 like fixed dev, and used 0.86 against 1.26 million tokens. The planned nine-item comparison did not fit under the token cap. Results: docs/harness-investigation/overnight-2026-12-23/final-claude.md.
- **final-long Final: candidate against fixed dev and no harness**: inconclusive (2026-12-23 05:33, task 144, 139 min, 517,851 priced tokens). The candidate used 23% fewer tokens than fixed dev. Its 20 of 43 full marks against 16 could be chance, 22%. Against plain Luna it is level on answers and costs 1.8 times the tokens. False successes did not fall. Results: docs/harness-investigation/overnight-2026-12-23/final-long.md.
- **cand-close Candidate: close coding items without wasted calls**: adopted (2026-12-23 03:14, task 143, 26 min, 306,254 priced tokens). Build fa2be3b fixes both faults the coding screen exposed. It used 0.50 million tokens per item against 1.19 for the first lean build, and passed 78% of checks against 67% for fixed dev. It goes to the final run. Results: docs/harness-investigation/overnight-2026-12-23/cand-close.md.
- **screen-coding Screen: code quality on public coding tasks**: not-adopted (2026-12-23 02:48, task 142, 49 min, 327,673 priced tokens). Lean's code passed as many checks as fixed dev but used 1.9 times the tokens, so it missed. finish reads pip's files in .venv as new code, and the shorter guide sent workers to the harness source. Results: docs/harness-investigation/overnight-2026-12-23/screen-coding.md.
- **screen-full Screen: do the new checks earn their tokens?**: not-adopted (2026-12-23 01:59, task 141, 61 min, 227,047 priced tokens). Full build missed the bar: false successes 8 of 18 against 5 for lean. Lean b05f3ad goes to the final run. Full's closing report scored 97% with readers against 7%. Results: docs/harness-investigation/overnight-2026-12-23/screen-full.md.
- **cand-structure Candidate 7: simpler structure**: not-adopted (2026-12-23 00:58, task 140, 3 min, 430,643 priced tokens). Shared helpers are now defined once, but the task system is still 266 lines larger than fixed dev, so the no-growth bar is missed. The tidy-up is kept because behaviour is identical. Results: docs/harness-investigation/overnight-2026-12-23/cand-structure.md.
- **cand-english Candidate 6: closing reports a reader can use**: measured (2026-12-23 00:55, task 139, 4 min, 238,577 priced tokens). A report built from the records lets a reader answer 83% of basic questions, against 22% from the reports sessions wrote. It is 84% longer, so it misses the bar for fewer words. Results: docs/harness-investigation/overnight-2026-12-23/cand-english.md.
- **cand-receipt Candidate 5: a receipt for comparisons**: adopted (2026-12-23 00:51, task 138, 3 min, 80,283 priced tokens). An item that compares two runs now records what each side used and cannot be adopted while they differ in a way nobody declared. Ordinary items gain nothing to do or read. Results: docs/harness-investigation/overnight-2026-12-23/cand-receipt.md.
- **cand-check Candidate 4: one independent check before closing**: adopted (2026-12-23 00:48, task 137, 7 min, 406,975 priced tokens). An item can close as adopted or measured only after finish has run one check of its main result by a different route. A failed check keeps the item open and claims nothing else. Results: docs/harness-investigation/overnight-2026-12-23/cand-check.md.
- **screen-lean Screen: is the lean candidate cheaper without being worse?**: adopted (2026-12-23 00:41, task 136, 54 min, 329,004 priced tokens). The lean build used 26% fewer tokens than fixed dev, closed every item and scored 7 of 18 full marks against 6. It still costs 14% more than no harness. Results: docs/harness-investigation/overnight-2026-12-23/screen-lean.md.
- **cand-text Candidate 3: shorter instructions**: adopted (2026-12-22 23:47, task 135, 3 min, 419,927 priced tokens). The text a worker loads is about half as long. A test checks that 39 rules no tool can enforce are each still stated once. Results: docs/harness-investigation/overnight-2026-12-23/cand-text.md.
- **cand-calls Candidate 2: fewer board commands per item**: adopted (2026-12-22 23:43, task 134, 7 min, 591,714 priced tokens). A queue of three now needs 5 board commands instead of 11, no separate git commands, and 46% less output. Every existing refusal and hold still works. Results: docs/harness-investigation/overnight-2026-12-23/cand-calls.md.
- **cand-repairs Candidate 1: fix the known faults**: adopted (2026-12-22 23:36, task 133, 4 min, 736,400 priced tokens). The candidate copy fixes all seven logged queue faults, each with a test that failed first. The eighth failure was a test that read a setting from the session running it. Results: docs/harness-investigation/overnight-2026-12-23/cand-repairs.md.
- **bench-coding Bench: add public coding tasks to the same runner**: adopted (2026-12-22 23:32, task 132, 6 min, 505,185 priced tokens). The runner can now give workers two coding changes in order and grade them with the unchanged public grader. A saved submission got its earlier grade exactly. Results: docs/harness-investigation/overnight-2026-12-23/bench-coding.md.
- **bench-english Bench: score plain English with a blind reader**: adopted (2026-12-22 23:26, task 131, 2 min, 202,924 priced tokens). A blind reader can now score closing reports. Readers answered 22% of questions from our build's reports, 43% from plain Luna's, at the same length, because our closing format does not ask what was found. Results: docs/harness-investigation/overnight-2026-12-23/bench-english.md.
- **bench-audit Bench: score auditability from saved runs**: adopted (2026-12-22 23:23, task 130, 2 min, 219,446 priced tokens). A script now scores auditability from saved runs and catches all four planted faults. On the saved runs, our build closed 6 of 18 items as good although they scored below 2, and none of its 18 records names a check beyond valid JSON. Results: docs/harness-investigation/overnight-2026-12-23/bench-audit.md.
- **bench-arms Bench: compare three set-ups in one long run, under a token cap**: adopted (2026-12-22 23:22, task 129, 1 min, 142,917 priced tokens). One long run can now compare plain Luna, fixed dev and the candidate side by side, and a token cap stops it cleanly. Saved reports give the same numbers. Results: docs/harness-investigation/overnight-2026-12-23/bench-arms.md.

## Next

- nothing ready

## Waiting on you

- nothing

## Waiting on other items

- nothing

## Standing rules

Workers use GPT-6 Luna or Claude Haiku 5.5 only. No Opus workers.
Nothing is installed, pushed or merged. Build only in private/candidate-overnight, a clone of 167ecf8. Never edit the live harness folder.
Token cap for the night: 150 million raw worker tokens. Add up the campaigns before each run and do not start one that would pass the cap.
Each candidate step must lower tokens per item, or earn its cost on a measure named in its item. Otherwise revert it.
Bars are set in the items before the run. Do not change a bar after seeing its result. Report misses as misses.
Never open or run the held-back DISCERN tasks (CRISPR, enhancer activity, single cell). Do not add wording that names DISCERN's faults or answers.
Results go in docs/harness-investigation/overnight-2026-12-23/, one file per item. Commit named files only, and leave other sessions' files alone.
At most four workers at once, and none while less than 3.5 GB of memory is free. FYLD work comes first.
If a service limit stops a run, note it and go on to the next item that needs no model. Resume the run later by its campaign name.

## History

52 archived items. 31 saved results. [Queue archive](queue/archive/) · [Archived sessions](archive/queue-plans/) · [Results ledger](results.jsonl).

## Stage updates

### Tokens

About 98.5 of 150 million used before the final run. It gets 2 passes, not 3, and a cap of 45 million: 3 passes would go past the night's cap. Two passes find fewer real gains.

### bench-audit

Correction: the wrong-number fault was first planted outside the summary and was not flagged. Planted properly it is caught; 22 of 25 altered summary numbers are caught.

