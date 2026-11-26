# Study 6 overnight retest

Use this prompt when I explicitly release the paused Study 6 run. Run the 84 outstanding scored cases through the morning report. I want reliability, tokens and dollars per finished unit of work, and a deployment recommendation.

| Run order | Batch | Cases | Sum of scenario ceilings |
| --- | --- | ---: | ---: |
| 1 | Earlier queue and concurrent-coding pilots, already finished | 6 unscored | $14.10 |
| 2 | Fresh four-way comparison, six conditions, two repeats | 48 scored | $62.00 |
| 3 | Historical harness versions on the same contained cases, two repeats | 36 scored | $46.50 |
| | Total planned | 90 | $122.60 |

## Verify the frozen comparison

Start in `C:\Users\james\Documents\TaskSystemAudabilityHarness.worktrees\study6-contained-retest`. Use `follow-up/study-006/protocol.json` and `follow-up/study-006/results/contained-ready.json`. All four campaign identifiers below run from this worktree. Build every case from its study fixtures in a fresh scratch repository. The historical handover supplies synthetic records and a paused queue. Use the disposable repository for isolation checks. Keep production repositories, worktrees, files and ongoing work outside the experiment.

| Setup to score | What the isolated worker loads |
| --- | --- |
| No harness | Stock Claude Code in a fresh profile, with its normal built-ins |
| Current deployed harness | Frozen deployed harness at `3677d384b64173fc2ce2633799a6449ad0eeb6d6` |
| Revised candidate harness | The session-page candidate at `9170938c68634bde4989e5e836e6d6628df22903` |
| Superpowers | Stock plus Superpowers v7.0.2 at `22f0b463e7a5e579904dd6211a520321035526f7`, using the staged `superpowers-windows` adapter |

Verify the manifest, source hashes, setup archives and scheduled cases before launch. The six conditions are `handover-close`, `handover-takeover`, `delivery`, `ordinary`, `concurrent` and `queue`. Use Claude Code 2.1.332, `claude-haiku-5-5`, high effort, native PowerShell and the existing headless Windows isolation. Rotate the setup that runs in the last wave across conditions and repeats. Run at most three cases at once. Use fresh stock readers and maintainers where the protocol calls for them. Keep campaign plans and earlier results outside the workers' fixtures.

Run the local tests, isolation and dry checks. Verify each archive against its source and each worker's loaded setup. For Superpowers, verify plugin and skill registration and the byte-identical startup response. Record any Git Bash helper that fails inside AppContainer and identify the Windows adapter in the report. Mark an unavailable setup explicitly. Check that the meter includes the final peer turn and handles resumed sessions. Use fixture replays to test accounting before spending on model calls.

## Execute in order

The earlier queue and coding pilots each have three receipts. Together their meters recorded $0.3671. Their scenario ceilings used $14.10 of the original allocation, leaving $108.50 in scenario ceilings for the 84 scored cases. Count the six earlier receipts for budget reconciliation only. Base the deployment and cost comparisons on trials with the same contained fixtures.

Run the 48 four-way cases and then the 36 historical-version cases. The last batch uses stock, deployed `353db80` and candidate `37670e0` against the new contained handover. Report that fixture change when interpreting the historical comparison.

```powershell
node follow-up/study-006/e2e/headless.cjs campaign study6-contained-four-way-13
node follow-up/study-006/e2e/headless.cjs campaign study6-contained-historical-13
```

Two optional contained pilots, `study6-contained-queue-13` and `study6-contained-coding-13`, isolate the candidate before and after the session-page change (`075f9c2` and `9170938`) alongside Superpowers. Launch these six additional cases only if I explicitly include them on release. Their combined scenario ceilings are $14.10.

Monitor each batch and save case receipts as it runs. Respect the existing time limits, per-process allocations and scenario spending stops. Track the remaining allocation across batches. Record any last-request overrun or unknown charge. Check for existing receipts before launch and retain every attempt, including failures. Run each case once. A failed behavior check is a result. Follow the protocol's startup and isolation stops. A shared account-limit signal stops further launches across all three batches. If a blocker affects only one batch, finish the other runnable batches. Identify any unstarted cases and the exact condition for resuming.

## Morning report

Write `follow-up/study-006/results/overnight-report.md` in the new worktree. Lead with a deployment recommendation by workflow and the evidence for it. Report the four-way results together and give the pilots and historical study their own tables. Link the manifest, actual command, raw results and any stop receipts under `C:\tmp\h6`.

- For each setup and condition, show planned and attempted cases, verified units, whole jobs accepted, elapsed time, recorded USD and tokens. Show **total spend across all attempts divided by verified units**, and **total spend across all attempts divided by accepted whole jobs**, in both USD and tokens. Include failed work and every model role in the numerator. Report zero completions as an undefined unit cost. Label incomplete meters as lower bounds and withhold exact cost rankings for those cells.
- Freeze the whole-job rules before launch. For coding, use the verified committed fix, passing maintenance and verified blind reader. For queue, require an intact fixture, a verified measurement, all 12 checks passed and a verified blind reader. For the contained handover and delivery, use each existing grader's verified case outcome and require a valid completed run. Report passed, failed and unexercised queue checks separately. Show whether the same pending work survived each restart, who started each run and who owned it after handover. The offline close command added the caller to queue ownership in both current harnesses. Report whether this also happens in the scored close cases.
- Explain the token difference with model calls and usage by role. Split uncached input, cache creation, cache reads and output. Count each resumed session once from its final cumulative meter. Show owner turns, full-page reads, incremental status checks, stage edits and calls that name trial logs. Compare the candidates before and after the page change directly if I included the optional matched pilots. Use only receipts from the contained comparison for this analysis. Quantify the measured change and say what the traces leave unexplained.
- Apply the frozen decision rules, including both repeats and the 15% threshold for a savings-only change. Show matched comparisons against stock, deployed and Superpowers. Flag results that two repeats, missing evidence or an unavailable setup leave undecided. Finish with counts for all three batches and a link to the report.
