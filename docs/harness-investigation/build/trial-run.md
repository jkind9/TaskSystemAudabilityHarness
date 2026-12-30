# Trial run of stock, dev and candidate · trial-run

**The benchmark runs, counts and grades correctly, but it is not ready for an overnight run.** All 15 sessions finished and were graded. The test container blocks two ordinary actions, and one of them costs only our builds. Fix both first.

**This trial names no winner.** 15 sessions cannot. Each side had five, on four tasks, one try each. In earlier runs the same build scored differently on the same task.

The trial used 17,677,543 raw tokens. The cap was 32 million and the owner allowed 35. Sessions ran for about 25 minutes in total. [Task 265](../../../task_list/queue/trial-run.md)

The sides are no harness (`stock`), dev `90e0bd3` and the candidate `239d162`.

## What broke or misled

1. **Sessions cannot delete their own files.** PowerShell's `Remove-Item` was refused in 14 of 15 calls, across 6 sessions and all three sides. The other call named a folder that did not exist yet.
   - It can cost our builds more. In the candidate's `signaleda/6` session a leftover draft counted as duplicate code. `finish` refused twice and the item stayed open. Stock has no such check.
   - 499,000 of that session's 1.13 million input tokens came after the first refusal. Some of that would have been spent anyway.
   - The cause is not known. The container has modify rights on the file. I did not run a probe, because it needs new folders on `C:\tmp`.
2. **Python's temporary folders do not work.** A script can make one but cannot write inside it. All three coding sessions lost several calls to this. `pip` could not install, and tests that use a temporary folder failed. It hits every side. The likely cause is that Python limits such a folder to its owner, which leaves the container out.
3. **Two of the three analysis tasks have little room to show a difference.**
   - `signaleda/2`: none of 24 earlier grades reached 3 of 3. 7 were Haiku and 17 were GPT-6 Luna. All three sides scored 1 here.
   - `locus/17`: 7 of 8 earlier Haiku grades were already 3 of 3. All three Sonnet sessions scored 3.
4. **The coding score hangs on one unclear field.** Dev passed 38 checks, the candidate 34 and stock 31. Dev passed seven checks on the first change that both others failed. The request does not say whether `now_local` is the start time given or the job's own trigger time. Dev chose the trigger time and the others the start time. That fits all seven checks, but I did not prove it. Nine other checks failed on every side.
5. **"Refused tool calls" misses refusals by `finish`.** It shows 3 for dev and 0 for the candidate. `finish` also refused the candidate twice and dev once. Dev's was for library code in its own `.venv`.
6. **The web lookup flag is wrong for coding.** It marked all three sessions. Each was a `pip` command, or a message that mentions one. No session looked anything up.
7. **One token count has an unexplained gap.** The dev coding session's log holds 80,080 fewer input tokens than the client's total, about 2%. The larger number was charged. The other 14 match exactly.
8. **Times are not fully comparable.** Two sessions ran alone because of `--first`: the candidate on `signaleda/2` and stock on Sonnet. The others shared the PC with one to three more.
9. **Small report faults.** After `--first`, the report says the waiting sessions had no room or were stopped. They were only waiting. Coding receipts do not name the run folder.

No session timed out, reached its token or dollar ceiling, or was refused by the service. **Those paths are still tested only by simulation.**

## Each side

| | Stock | Dev | Candidate |
|---|---:|---:|---:|
| Sessions valid, of 5 | 5 | 5 | 5 |
| Haiku analyses, mean of 3 points (3 tasks) | 2.33 | 2.00 | 2.00 |
| Haiku analyses with full marks | 2 of 3 | 1 of 3 | 1 of 3 |
| Sonnet analysis (1 task) | 3 of 3 | 3 of 3 | 3 of 3 |
| Haiku coding, checks passed (1 problem) | 31 of 50 | 38 of 50 | 34 of 50 |
| Tokens, Haiku analyses, millions | 1.78 | 2.58 | 2.68 |
| ...typical ratio to stock per task | 1.00 | 1.45 | 1.51 |
| Tokens, Sonnet, millions | 0.20 | 0.62 | 0.42 |
| Tokens, coding, millions | 3.04 | 4.04 | 2.31 |
| **All tokens, millions** | **5.02** | **7.25** | **5.41** |
| All minutes | 18.8 | 20.4 | 21.9 |
| Calls refused by a hook | 0 | 3 | 0 |
| `finish` refusals | none possible | 1 | 2 |
| Items left open | no record | 0 | 1 |

The candidate's token figures include the cost of fault 1.

The lead recomputed the per-side totals independently from the receipts: 5.02, 7.25 and 5.41 million tokens, 17.68 million in total.

## Each session

| Task | Model | Side | Score | Tokens | Minutes | Turns | Timed out | Lookups |
|---|---|---|---:|---:|---:|---:|---|---|
| `signaleda/2` | Haiku | stock | 1 of 3 | 615,428 | 3.4 | 16 | no | 0 |
| | | dev | 1 of 3 | 829,633 | 2.9 | 19 | no | 0 |
| | | candidate | 1 of 3 | 966,983 | 4.4 | 22 | no | 0 |
| `signaleda/6` | Haiku | stock | 3 of 3 | 467,128 | 3.2 | 13 | no | 0 |
| | | dev | 2 of 3 | 1,000,953 | 4.2 | 24 | no | 0 |
| | | candidate | 3 of 3, item left open | 1,181,900 | 5.5 | 20 | no | 0 |
| `locus/17` | Haiku | stock | 3 of 3 | 700,142 | 3.8 | 19 | no | 0 |
| | | dev | 3 of 3 | 752,649 | 3.0 | 16 | no | 0 |
| | | candidate | 2 of 3 | 535,799 | 3.1 | 12 | no | 0 |
| `locus/17` | Sonnet | stock | 3 of 3 | 203,408 | 1.3 | 7 | no | 0 |
| | | dev | 3 of 3 | 624,160 | 2.5 | 14 | no | 0 |
| | | candidate | 3 of 3 | 419,353 | 2.3 | 10 | no | 0 |
| `file_backup` | Haiku | stock | 31 of 50 | 3,035,666 | 7.2 | 35 | no | 0, `pip` only |
| | | dev | 38 of 50 | 4,037,921 | 7.8 | 46 | no | 0, `pip` only |
| | | candidate | 34 of 50 | 2,306,420 | 6.8 | 33 | no | 0, `pip` only |

## What was checked in every session

| Check | Result |
|---|---|
| Token count complete, nothing estimated | 15 of 15 |
| Only the model asked for answered | 15 of 15. The client accepts `claude-sonnet-5-6`. |
| High effort recorded | 15 of 15 |
| Right harness copy | Every file matches its commit: 239 for the candidate, 843 for dev. Stock had none. |
| Start hook passed | 10 of 10 on our builds |
| Attempts to reach outside, or at the answers | 0, by the runner's own lists |
| The sign-in token in a log or saved file | 0 |

**Limit of the token check.** It shows the token was never printed. It cannot show that no script could read it. A search of dev's files does find `sk-ant-` four times. Those are blank examples in a skill file that ships with dev.

**Message hooks are unproven.** The client does not record them in any session on this PC.

**Left behind.** `C:\tmp` has 12 container permissions, `C:\tmp\h6` 11 and its `discern` folder 3, as before. There are 33 study profiles and 33 package folders, as before. No process or lock remains. Five run folders stay in `C:\tmp\h6\discern`, about 2.4 GB in total. I kept them as evidence.

## Before an overnight run, most important first

1. Let sessions delete their own files. Prove it with a check that uses no model, on all three sides.
2. Make Python's temporary folders work, and add that to the same check.
3. Choose tasks with room to differ. Use earlier grades from other runs, never this trial's result.
4. Use more than one coding problem. Report groups of checks that fail together, because 50 checks are not 50 separate results.
5. Count `finish` refusals, and list `pip` apart from real lookups.
6. Explain the 80,080 token gap, or state it with the results.
7. Cause one timeout and one ceiling stop on purpose with a real client. This needs owner approval, because it spends tokens.
8. Run every timed session with the same number of others beside it.
9. Build the handover test. It is still missing, and it covers the harness's main purpose.
10. Correct the two small report faults.

After 1 and 2, the token figures here should not be mixed with new ones.

## Figures for planning

| Kind of session | Sessions | Mean tokens | Range | Mean minutes |
|---|---:|---:|---|---:|
| Haiku analysis | 9 | 783,000 | 467,000 to 1,182,000 | 3.7 |
| Sonnet analysis | 3 | 416,000 | 203,000 to 624,000 | 2.0 |
| Haiku coding, two changes | 3 | 3,127,000 | 2,306,000 to 4,038,000 | 7.3 |

The [overnight plan](fair-benchmark.md) assumed about 1.47 million per analysis. At these means its 226 million would be about 140 million. All analyses here come from one short family of tasks, so keep the larger figure when setting a cap.

Usage was low. The five-hour figure reached 4% and the week moved from 17% to 18%, by the last session's start.

## Commands

All ran from the candidate checkout with the runner as committed in `c1509e5`. Each ran once. `A` is `stock,90e0bd3,239d162`. Every run also had `--passes 1 --cap 32 --budget trial`.

| Command | Exit |
|---|---:|
| `run.cjs long --model haiku --arms A --tasks cf_gwas/locus/17,cf_gwas/signaleda/2,cf_gwas/signaleda/6 --name trial-haiku --first 239d162` | 0 |
| `run.cjs long --model sonnet --arms A --tasks cf_gwas/locus/17 --name trial-sonnet --first stock` | 0 |
| the same without `--first` | 0 |
| the first command without `--first` | 0 |
| `coding.cjs run --model haiku --arms A --problems file_backup --name trial-coding` | 0 |
| `coding.cjs grade trial-coding` | 0, all three grades valid |

Logs, receipts and grades are in `private/discern/campaigns/trial-haiku`, `trial-sonnet` and `private/discern/coding/campaigns/trial-coding`. The inspection scripts are in `private/trial-run`. Git ignores all of them.

No tool, task or rule was changed during the trial.

Changed: this report only.
Checked: the six commands above -> all exited 0, 15 of 15 sessions valid and graded.
Left over: the ten points above and the lead's review.
Record: task 265.
