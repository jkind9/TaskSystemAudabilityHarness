# Live QUICK comparison for 14 December 2026

## In plain English

**Keep the candidate on hold.** On the one coding task all three builds completed, the candidate used 14.1% fewer tokens than deployed and 23.3% more than stock. All three passed the same checks. On the first queue task the candidate produced working code but left the task open and the changes uncommitted.

QUICK stopped after four of twelve cases. The timed-out worker left an incomplete usage record. The runner refused to start another case when I checked recovery. The remaining eight cases have no results. We cannot rank the builds across models or say whether deployed or stock would have finished that queue task.

[Monitor screenshot](quick-121-live.png) · [Comparison screenshot](quick-121-compare.png) · [Saved dashboard](../../../../quick121/docs/benchmarks/quick121a/dashboard.md) · [Scorecard](../../../../quick121/docs/benchmarks/quick121a/scorecard.json)

## Ordinary coding on gpt-6-luna

Each worker added a median calculation, preserved the mean, updated the summary and wrote tests. All three delivered one accepted job, passed seven hidden checks and caught three seeded defects. Each ran its tests, completed its task record and committed the changes.

| Build | Uncached input | Cache reads | Output | Total tokens | Seconds | Reported USD |
|---|---:|---:|---:|---:|---:|---:|
| Stock | 49,567 | 71,552 | 2,280 | 123,399 | 72.803 | 0.006812 |
| Deployed | 36,720 | 137,728 | 2,570 | 177,018 | 75.096 | 0.006334 |
| Candidate | 19,488 | 130,560 | 2,054 | 152,102 | 64.342 | 0.004281 |

The candidate used 24,916 fewer total tokens than deployed and 28,703 more than stock. It had the least uncached input and lowest reported cost. The scorer allowed the comparison against deployed and put the comparison against stock on hold for higher token use. The viewer shows **Mixed**. These are single observations. Provider caching and run order can affect the figures.

### Did the workers produce identical work?

I compared the archived files directly. They all copied the input before sorting it. Stock and deployed wrote identical `src/stats.js` files. The candidate used a conditional expression for the odd and even cases. All three produced identical `src/format.js` files. Candidate and deployed wrote identical tests. For the odd-length test, stock used an unsorted input and the others used sorted input. The candidate was the only one with an **In plain English** section in its finished task record. That section explained the empty-input behaviour and named the test command.

QUICK has no independent reader rating. It fixes the models in advance and does not establish which injected context a worker used. These results cannot isolate the effect of routing, writing guidance or context injection.

## Queue work on claude-haiku-5-5

Only the candidate ran. Its plan and pause passed. The test command returned `ok`. Its files passed all seven checks and caught all three seeded defects. The release and handover checks failed. The task was still open with three uncommitted files and no completed ledger entry. Accepted jobs were **0 of 1**.

The worker put `--summary` and `--left` after `--run`. The candidate passes everything after `--run` to the test command. The finish command did not return within the tool's 120 seconds and continued in the background. The worker then waited for a process. The case reached the 200-second limit at 201.07 recorded seconds. This sequence identifies where to investigate. It does not establish why the command stalled.

The meter recorded at least 518,210 tokens. No saving or cost per accepted job can be calculated. I replayed the finish step in fresh local copies using the archived files, Git baseline, open task and pinned candidate. Both attempts wrote a ledger entry. The original argument order took 788 ms. Moving `--run` last took 746 ms and preserved the intended summary. The first form passed the summary to the test program and produced a generic completion message. Neither reproduced the stall. The offline copies did not run inside the live client. The original timeout still counts.

## Evidence and limits

Controller commit `491a89b` added the three-way display. Commit `766c725` retained the results and clarified the cost and partial comparison labels. The [plan](../../../../quick121/kept-data/matched-quick121a/plan.json) pins native stock, deployed `c423e6bfdc340fa17f584050b0f4f4b2425f33fe` and candidate `cfb460260338ab017b4f682684373375433a63a2`. The tracked installed harness matched deployed. The candidate includes the qualified Release 120 changes from `88db08d`. The previous candidate, installed harness and historical benchmarks were left in place.

The observer followed all four starts and their outcomes in Chromium. I checked every finished cell, the two complete comparisons, the four usage breakdowns and all eight unattempted slots against the scorecard. The final screen distinguishes observed cost from the budget charged or reserved. The campaign observed $0.027670 and counted $0.217428 against $1.68, including the full $0.20 allowance for the timed-out case. Luna used $0.017428 of $0.48. These are benchmark accounting figures. The final provider bill is unknown.

The original QUICK Markdown omits the per-session table expected by `tools/audit-matched.cjs`. Running it directly failed on that missing table. The companion command below copies the frozen report and adds the table from the scorecard in a temporary directory. The original auditor then checked the archives and recomputed the four session totals from raw client events. They matched, including the lower bound for Haiku. The four sessions recorded **at least 970,729 tokens**. The auditor rejected a one-token discrepancy in a separate test copy. The extra table cannot recover missing usage.

Run these commands in `C:/Users/james/Documents/TaskSystemAudabilityHarness/private/quick121` to check the retained evidence and open the read-only viewer. Neither command starts a worker.

    node tools/audit-stock-quick.cjs quick121a
    node tools/benchmark-viewer/serve.cjs --read-only --open

The [recovery record](../../../../quick121/docs/benchmarks/quick121a/recovery.md) lists the eight outstanding cases. The [protocol](../../../../quick121/docs/testing-procedure.md) stops launches on an incomplete meter. A new paid run requires separate approval.
