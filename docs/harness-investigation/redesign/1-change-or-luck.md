# Can we tell whether a change helped?

## What to do, and why

Choose one outcome, a worthwhile gain, a fixed budget and failures that rule out adoption before starting.
Compare the same tasks in random order and count how often the change wins.
Keep the current build when the result is unclear, since even 30 runs often missed a 20% saving.

## What we knew

[Three queues](../next-version/final-analysis.md) cost 0.56, 1.25 and 2.41 times as much after a change. [One message](../next-version/r2-report.md) scored 0 to 78 across four readings. Lower cost can also mean unfinished work.

## What the research says

- [Miller, 2024](https://arxiv.org/html/2411.00640v1#S3) derives why pairing helps when models struggle on the same questions. With equal spread and correlation 0.5, pairing halves the variance of the difference. This is a worked example without a sample, from a preprint.
- [Zheng et al., 2023](https://arxiv.org/pdf/2306.05685#page=7) found 85% GPT-4 agreement with experts against 81% between people excluding ties (80 questions, six models, about 3,000 expert votes). [Judging the Judges, 2025](https://aclanthology.org/2025.ijcnlp-long.18.pdf#page=7) tempers that finding. Across a study of 15 judges and 22 tasks with over 150,000 evaluations, GPT-4 scored 0.97 for repeats but 0.82 for consistency when order changed on paired MTBench answers. Both conference papers were peer reviewed. Neither validates our reader.
- [Simmons et al., 2011](https://pages.ucsd.edu/~cmckenzie/Simmonsetal2011PsychScience.pdf#page=4) ran 15,000 simulations. Testing after 20 and again after 30 observations per group raised false alarms from a nominal 5% to 7.7% (peer reviewed).

## What we tested

Rules written before running the scripts.

1. Replace a 20% fall or rise in total tokens with a two-sided sign test at 5%. Count which build wins each pair and ignore ties. Reject any rule that calls over 5% of unchanged comparisons different. Call a saving detectable if at least 80% of trials find it. Try 10, 20, 30, 40, 50, 60 and 80%.
2. Spread the same budget across different tasks instead of repeating one. Expect more detections at 30 runs with a 30% saving. Drop the claim if it fails to beat repeats. Also try unrelated tasks on each side.
3. Average more readings of each report. Require independent averages within 10 percentage points at least 90% of the time. Otherwise keep scores descriptive. For fixed scripts require identical counts on three runs and every planted fault caught without false alarms.

**1 and 2.** We used all 32 same-task pairs from one Luna campaign on identical build `167ecf8`. All had token counts. One lacked a finish flag, so these measure spending only. Each of 10,000 trials randomly swapped sides per pair and cut one side's tokens by a fixed percentage. We sampled distinct tasks without replacement. For repeats we flipped the same two runs again each time. For unrelated tasks we drew independently with replacement.

| Total runs | False alarms, sign | False alarms, totals | Smallest tested saving found 80% of the time by sign |
|---|---:|---:|---:|
| 6 | 0% | 30.12% | none |
| 10 | 0% | 16.09% | none |
| 12 | 3.15% | 13.70% | 50% |
| 20 | 2.30% | 5.13% | 40% |
| 30 | 3.38% | 1.63% | 30% |

Sign passed. Totals failed across budgets, though at 30 runs they caught 94.82% of 30% cuts. Sign found 87.69% versus 72.43% repeating one task and 74.68% unmatched (false alarms 3.22% and 3.71% respectively). Breadth passed here. At 12 runs repeats won 72.61% to 39.35%. Two observations per task cannot show the full range of fresh repeats.

**3.** We drew two averages independently with replacement from four readings of a randomly chosen report (six reports, correct minus control out of nine). For 1/2/4/8/16/32/64 reads, 38/46/65/81/91/97/99% agreed within ten points. Only 16 onward passed in simulation. No evidence found that 16 fresh reads suffice.

Three replays agreed. The command counter returned 2 and 4 on synthetic logs of those lengths. Actual worker counts matched on 5/32 pairs, tokens on 0 and grades on 20. The lab measured branch complexity of 6 and 9 on the same two functions each time. Each evidence replay found 75/75 altered hashes, 75/75 missing receipts and 75/75 wrong commits, plus 10 real changes with 0/75 false alarms. Fixed checks passed.

## Decisions for the new harness

| Action | What exactly | Evidence and strength | Patch | Files | Required tests | Undo |
|---|---|---|---|---|---|---|
| Keep | Scripted counts, code checks and planted faults for fixed inputs | Strong for these fixtures only | none | audit.cjs, complexity.cjs, evidence.js | Repeat and check clean cases | Retain raw logs |
| Add | Paired sign test for direction | Exact under independent fair signs, limited local sample | none | compare.cjs | Ties, reversal, unequal lengths | Remove script |
| Drop | Decisions from token totals alone, worker command counts, complexity alone or AI points | Local evidence, upkeep untested | none | Study reports | Check delivery and faults separately | Reassess on fresh tasks |

## Not settled

Have the owner and judge independently choose left, right or tie on eight hidden pairs and state the next action. Reverse order for the judge. Publish all choices, exact agreement, reversals and unsafe advice the person rejected. Let the owner settle disagreements. Test transfer on fresh tasks before trusting a score.

## How to repeat it

Run `node tools/redesign/1-change-or-luck/analyze.cjs` for tests and [every result](../../../kept-data/redesign/1-change-or-luck/results.json). Pairs hold tokens, commands and grade. Counts follow the cuts, starting with false alarms. Add `--extract` for private DISCERN same-luna-long and replay-20261223T1307. Run `node tools/discern/replay-evidence.cjs private/lab-1-luck/harness private/discern/campaigns/night-final` three times. Lab `1c82b25` unchanged. Saved GPT-6 Luna work only. Zero new worker tokens.

For live tests interleave builds in the same window. Repeat each task three times per build. Show every attempt and compare one median per independent task or queue. Five to 30 runs thus cover at most five pairs of medians. Even five unanimous wins give 6.25% by chance either way. Treat these as pilots. Stop early for harm or budget and claim no win.

Run `node tools/redesign/1-change-or-luck/compare.cjs lower '[4,5,6]' '[3,4,5]'` with old then new in matching order. Use `higher` for gains. It prints `better`, `worse` or `cannot tell`. Check the size of the gain and equal quality separately.
