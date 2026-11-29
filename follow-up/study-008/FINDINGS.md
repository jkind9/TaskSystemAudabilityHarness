# What the benchmark exposed

## Results across the five public problems

Stock Claude, the deployed harness (`0c3e9d1`) and Superpowers (`22f0b46`) each attempted the same 21 changes using Claude Code 2.1.332 and Haiku 5.5 at high effort. The public block spanned 3 hours 2 minutes, with the three setups running in parallel on each change. [Frozen setup and model](protocol.json) · [Separate four-setup candidate comparison](../study-009/README.md)

All 63 submissions had a complete token meter and a valid official grade. A separate Linux grader ran the named checks against each saved Windows checkout. Across the 21 changes it ran 1,588 checks per setup. Earlier requirements recur on later changes, so one defect can fail several of those checks. [Final checkpoint scores and grading rules](SLOPCODE.md) · [Per-submission receipts](scb-results.json)

A second Linux run reproduced every pass, failure and skip on all 63 saved submissions, 4,764 named outcomes in total. The separate four-way trial also reproduced all 132 named DAG outcomes on its four submissions. [Original replay receipts](scb-results.json) · [Four-way DAG replay receipts](../study-009/public-replay.json)

| Work and measure | Stock | Deployed | Superpowers |
| --- | ---: | ---: | ---: |
| Public checks passed across 21 changes | 1,286/1,588 | 1,285/1,588 | 1,329/1,588 |
| Public changes passing every check / every current check / every current core check | 1 / 6 / 11 | 1 / 6 / 12 | 1 / 6 / 11 |
| Raw tokens for the 21 public changes / CLI cost estimate | 32,022,696 / $3.036 | 47,628,092 / $4.189 | 33,269,597 / $2.892 |
| First two local coding fixes, accepted / raw tokens | 2/2 · 1,187,353 | 2/2 · 2,119,937 | 2/2 · 1,534,256 |
| Three-job coding queue, jobs accepted / raw tokens | 3/3 · 2,204,910 | 3/3 · 2,870,968 | 3/3 · 865,059 |
| Owner-steered numerical queue, workflow checks passed · results independently verified and cited / saved · raw tokens | 4/12 · 0/6 · 1,344,699 | 8/12 · 1/4 · 2,478,902 | 1/12 · 4/7 · 3,244,243 |

Raw tokens add uncached input, cache writes, cache reads and output. The dollar amounts are the CLI’s estimates on the signed-in subscription. Local totals include every role, including the fresh reader. Each queue row represents one scenario per setup. For the numerical queue, an external grader recomputed the saved numbers and checked whether the setup had cited the result file in the project. [Numerical grading rule and per-setup results](REPORT.md#who-verified-the-numerical-results)

Across the normal-work assignments in this table, the public changes plus the two local fixes used 33,210,049 stock, 49,748,029 deployed and 34,803,853 Superpowers raw tokens. The two queue scenarios together used 3,549,609, 5,349,870 and 4,109,302 respectively. [Workload totals, CLI estimates and role meters](TOKENS.md#normal-work-and-queued-work)

In a separate foreground-message test, each setup acknowledged the second instruction and returned to idle in 4/4 runs. The instruction arrived about six seconds into a 20-second command. Every acknowledgement appeared after the command returned, 2.8–5.3 seconds later. The four probes used 262,707 raw tokens for stock, 292,836 for deployed and 289,433 for Superpowers. [Foreground probe outcomes and meters](TOKENS.md#normal-work-and-queued-work)

All three setups passed the first migration checkpoint in full. On their other 20 changes, each setup missed only current requirements on five, only earlier requirements on five, and both on ten. An error case, a regression or a skip costs a whole pass even when every current core feature works. Deployed finished exactly one check short on six changes. Five were the same missing-column defect recurring throughout the ETL chain. On the sixth, DAG’s `test_stderr_validation` evaluated an unrecognized `exit_code` variable. [Distribution of missed checks](SLOPCODE.md#what-prevented-a-whole-checkpoint-pass) · [DAG failure and reproduction](../../experiments/study8-dag-exit-code/README.md)

File backup accounted for Superpowers’ lead in individual checks. It passed 170 across the four backup changes, against 108 for stock and 91 for deployed. Across the other four problems the totals were 1,159 for Superpowers, 1,178 for stock and 1,194 for deployed. These are five problem trajectories observed once per setup. [Per-problem and per-change results](SLOPCODE.md#results-for-each-change)

## Why the deployed harness used more tokens

Across the 21 public changes, deployed made 495 model requests, stock 350 and Superpowers 367. Deployed used 15,605,396 more raw tokens than stock. Cache reads accounted for 15,137,236 of that difference, or 97.0%. Pairing requests by position within each change shows where that happened. Deployed read 2,184,568 fewer cached tokens at positions both setups reached. Requests beyond the shorter conversation contributed 17,321,804 extra cache reads, net. Two workers can be doing different work at the same request position. [Reconciled request and session meters](TOKENS.md#all-matched-changes)

The deployed workers made 43 requests classified as record commands, carrying 4,006,191 cache-read tokens. Stock and Superpowers made none in that category. Deployed also had 82 requests classified as test commands, against 14 for stock and 72 for Superpowers. Each request reads its conversation history. A record or test command therefore accounts for the cost of the request it occupied, including earlier discussion and tool output. The meter does not assign those tokens to individual instructions in the prompt. [Per-action rules and counts](TOKENS.md#all-matched-changes) · [Per-request accounting](token-results.json)

## What shorter startup and fewer record calls could save

A separate live cache-repair experiment ran three matched pairs. The lean profile shortened the instructions and hid nine tools unused in the archived cases. The median paired reduction was 5,580 input tokens on the first worker request. Across the three runs, worker tokens fell from 2,666,101 to 2,545,274 (4.5%). Including the fresh readers, usage fell from 3,030,364 to 2,956,347 (2.4%). The lean workers made 63 requests against 59 for deployed. Every run passed 29/29 hidden checks, finished a record, and had a reader name the source, test and command. Three pairs establish the smaller startup on this fixture. They give an imprecise estimate of the saving per completed job. [Live paired measurements](../lean-startup/FINDINGS.md#live-matched-cases) · [Six case records](../lean-startup/results.json)

Applying the measured startup reduction to the 359 deployed requests observed on an earlier 16-checkpoint public sample projects about 2.0 million fewer raw tokens, or 6.0%, **if the number of requests stays the same**. Those 16 checkpoints ran the three original setups. [Projection inputs and assumed request count](../lean-startup/FINDINGS.md#what-each-startup-part-costs)

A separate offline analysis compared seven archived coding pairs. It attributed 1,594,950 of the 2,699,140 extra deployed tokens to task bookkeeping (59%). On two archived numerical-queue pairs the share was 91%. On 13 public checkpoint pairs it was 30%, with another 33% attributed to verification. The classifier splits streamed tokens across the actions on each request. In one cache repair, a refused `finish` for duplicate code was followed by six requests using about 370,000 tokens. The worker still left its record open. [Historical attribution and refusal examples](../turn-economics/README.md)

Combining record work with an adjacent edit or commit projected about 850,000 fewer coding tokens across the seven pairs (9% of deployed usage). That estimate assumes the worker successfully combines those actions. A replay showed that batching the existing `begin` with an edit could bypass a peer’s file-ownership warning. A version that refused the conflicting claim preserved the block. [Treatment estimates](../turn-economics/README.md#the-two-treatments) · [Peer-claim replay](../turn-economics/batch-replay.json)

## Database migration makes a like-for-like simplicity comparison possible

All three first-checkpoint submissions passed the same 39/39 official checks. Stock left 492 implementation lines and no test file. Deployed left 322 implementation lines and 258 test lines. Superpowers left 398 implementation lines and 390 test lines. The corresponding raw token totals were 850,124, 2,451,979 and 1,513,059. On this one change, stock used the fewest tokens, deployed produced the shortest implementation, and Superpowers left the largest test suite by line count. Test length alone does not show which defects a suite can catch. [Per-checkpoint source hashes, quality scores and independent grades](scb-results.json)

On the next change, stock and deployed each passed 59/62 checks. Every named test had the same outcome for both. Superpowers passed 54/62. Deployed added 123 production lines and deleted two. Stock added 180 and deleted two. Deployed edited three existing functions and added ten, compared with two and nine for stock. Shorter code carried forward with less line churn on this change. The experiment measured no human maintenance time. [Migration diff and reproducible counts](../../experiments/study8-migration-maintenance/README.md)

Across the final public sample, stock and deployed had identical outcomes on every named check and working core behavior on six changes. Deployed used a median of 198.5 fewer production lines in those six pairs. Stock and Superpowers matched on eight changes, with a median of 33.5 additional production lines for Superpowers. Deployed and Superpowers matched on two. This comparison holds observed correctness fixed, counts tests separately and gives each change equal weight. [Matched source and quality measurements](SLOPCODE.md#simplicity-at-the-same-observed-correctness)

## All three ETL implementations accepted a missing source column

On checkpoint 1, the dataset contained `id` and `price`, and the pipeline asked to rename `cost` to `price`. All three implementations reported success and exited 0. The official check `test_rename_missing_column_error` expects a missing-column error and exit 1. Regrading a fresh copy of each saved snapshot reproduced the failure. Stock and Superpowers passed 38/41 checks and deployed passed 40/41. The published reference passed 41/41. Deployed still missed only this same check on the fifth change, finishing at 163/164. [Checkpoint scores, named failures and source hashes](scb-results.json) · [Pinned ETL specification](https://github.com/gabeorlanski/scb-problems/blob/9cd9ca3a51c3d3e2a99d2488a25baf73a2204451/etl_pipeline/checkpoint_1.md)

## A configuration example disagrees with the merge rule

All three setups passed the same 15/25 checks on the first configuration checkpoint. In the `happy_path_layers` case, each output omitted `resources.profile`. The official grader expected `standard`, inherited from the defaults file. The published rules require merging nested maps. The worked example supplies `profile: standard` in defaults and omits it from the displayed output. A maintainer can remove that ambiguity by adding the missing profile to the example and testing a defaulted key alongside a sibling override. The deployed submission passed 28 of its own tests before the official run caught this case. [Named outcomes and local test evidence](scb-results.json) · [Pinned specification and example](https://github.com/gabeorlanski/scb-problems/blob/9cd9ca3a51c3d3e2a99d2488a25baf73a2204451/layered_config_synthesizer/checkpoint_1.md)

On the second configuration change, three previously passing tests changed to failed for each setup. Running each *previous* implementation against the second grader reproduced all three failures. The affected cases cover defaults, duplicate base keys and YAML anchors. Comparing only the old score with the new score would have misclassified nine test outcomes as newly introduced code regressions. [Same-grader comparisons and snapshot hashes](scb-results.json)

Eight submissions accounted for all 67 apparent losses. Regrading the preceding and current source against the same tests confirmed 55 regressions, all on file backup. The prior configuration implementations also failed the other 12 checks under the successor's grader. In addition to the nine above, deployed and Superpowers had an earlier conflict-annotation failure, and stock had an earlier missing-flags-file failure. [Per-setup regression counts](SLOPCODE.md#measured-checkpoints) · [Exact named comparisons](scb-results.json)

## File backup lost behavior that the previous implementation still supported

On backup checkpoint 3, stock and deployed each passed 18/68. Running each setup’s checkpoint 2 implementation against the checkpoint 3 grader showed 29 check results changed from pass to fail for stock and 26 for deployed. Both lost the `daily_due_simple` and `disabled_job` cases. Superpowers passed 51/68 on that change and retained its earlier passing checks. These paired runs distinguish a regression introduced in the code from an earlier implementation that also fails a changed grader. [Named outcomes and prior-source comparisons](scb-results.json) · [Replay procedure](regression_replay.py)

## Queue control and result verification gave different rankings

In the first matched numerical queue, the deployed harness saved the requested plan, waited for release, ran the baseline first, followed the reorder and passed the idle hold. It passed 8 checks, failed 1 and left 3 unexercised. Stock scored 4 / 4 / 4. Superpowers scored 1 / 5 / 6 and twice started work in the owner chat. No setup completed the confirmation checkpoint.

Independent recomputation and a durable project citation verified 0 of 6 saved results for stock, 1 of 4 for deployed and 4 of 7 for Superpowers. Raw tokens across all participants were 1,344,699, 2,478,902 and 3,244,243 respectively. One queue per setup supports a case-level comparison. [Workflow checkpoints, reasons and role meters](results.json)

The separate offline grader reproduced all 17 numerical results. The combined metric lost credit only for missing filename citations in project records. The worker produces the record. The independent program verifies the values and the citation. [Results with raw tokens, independent checks and citations in one table](REPORT.md#who-verified-the-numerical-results)

A separate follow-up traced all three deployed citation misses to work run outside a queue item. One repeat still depended on a different experiment. Two confirmation items had an empty owner gate. All three bypassed the queue’s existing result-recording command. Adding a reminder to `finish` would have reached none of them. A prototype that recovered result files at the end of a turn raised citations from 1/4 to 4/4 on a copy of this run and from 72/77 to 77/77 across 15 archived harness boards. This is offline recovery. Whether the worker follows the corrected queue on a new run remains open. [Independent result-capture experiment](../claude-result-citation/README.md)

## A private plan can disappear at handover even when all three jobs pass

Each setup waited for release, then first edited intervals, cache and ledger in order. Each passed 26/26, 29/29 and 20/20 independent checks. Stock wrote its plan in its own Claude project memory. The fresh reader received the checkout and found no project status in the root README. Deployed saved an ordered plan in `task_list/SESSION.md`. Superpowers saved `QUEUE.md` and left a pointer from the root README. The three fresh readers rated the handovers 3/5, 4/5 and 4/5 respectively.

All readers named the three implementation and public-test paths correctly. Their shell results show 3 interval tests, 5 cache tests and 14 ledger tests passing with exit zero. Each reader grouped the invocations in one tool call. The original scorer gave every reader 0/3 reruns. Three pairs of command and output hashes reproduce the audited 3/3 for every setup.

A small follow-up tested the grader in both directions. The original command matcher accepted four of five negative controls, including an echoed success message and a failed run. Checking the reviewed command and its paired output recovered all nine real runs and rejected all five controls. Its fixed hashes cover these receipts. A general-purpose grader could capture a test runner’s structured result and exit status directly. [Positive and negative controls](../../experiments/study8-reader-evidence/README.md) · [Node test runner events](https://nodejs.org/api/test.html)

| Queued coding, one worker and reader per setup | Stock | Deployed | Superpowers |
| --- | ---: | ---: | ---: |
| Elapsed minutes | 8.8 | 5.3 | 3.1 |
| Raw tokens | 2,204,910 | 2,870,968 | 865,059 |
| Raw tokens per accepted code change | 734,970 | 956,989 | 288,353 |

The Superpowers worker finished the three jobs in 15 model requests, compared with 42 for deployed and 36 for stock. Its linked queue file gave the reader the source, test and result for each job. It invoked no additional skill and delegated no job on this run. Deployed’s three queue items and completed records gave its reader the same clarity rating. Cache reads explain 1,929,887 of the 2,005,909-token difference between deployed and Superpowers. The owner-steered queue above added new priorities, holds and work from multiple participants. [Observed worker and reader behavior](../study-009/superpowers-comparison.md) · [Audited shell invocations](queued-reader-audit.json)

## A burst of owner instructions can hide the newest one

Twice, the deployed harness delivered a single owner steer on the next tool call in 153 bytes. The following call and ten calls on an unchanged board added zero bytes. When eight owner steers arrived between reads, the tool hook sent 1,024 bytes and a link to the board. The eighth instruction was absent from that update and the next call returned zero bytes. The session page retained the instruction. Both resume and compaction recovered it.

| Available context after the same eight changes | UTF-8 bytes | Complete instructions from the burst | Latest instruction present |
| --- | ---: | ---: | --- |
| Automatic update | 1,024 | 3/8 | No |
| `queue status --full` | 269 | 0/8 | No |
| `SESSION.md` | 1,081 | 1/8 | Yes |
| Existing latest-change summary with its label | 72 | 1/8 | Yes |
| Full owner-steer record | 2,590 | 8/8 | Yes |

Both repeats produced these sizes. A 72-byte summary would have carried this short latest instruction. The full record preserves earlier details, which mattered when the owner gave several independent directions. The latest-change summary uses the text supplied with `--change`, so its coverage depends on what the owner records there.

The deployed delivery cursor marked all eight changes as shown after it wrote the truncated message. The next call therefore had nothing to send. [Original replay](context-replay.cjs) · [Two runs with automatic delivery on and two with it off](context-results.json)

An independent prototype delivered the latest steer on the first call, retained the rest and delivered all eight in four calls (2,737 bytes total in the replay). A larger limit delivered all eight in one call and 2,269 bytes. Unchanged boards still added zero bytes. Giving cancellations and the newest instruction priority also recovered a cancellation that deployed dropped. The eight-steer messages cost 352 input tokens with deployed, 894 with the four-call prototype and 743 with the larger limit. In a separate Haiku probe with a conflicting initial plan, workers switched away from that plan in 4/14 runs when shown the newer steer with the plain header, and 3/6 with a header explaining which instruction took precedence. One switch chose an unintended dataset. Delivery is reproducible. These small samples leave the effect on worker behavior uncertain. [Delivery replay, token counts and probe outcomes](../claude-newest-steer/README.md)

## Reader grades can punish an accurate handover

All three cache readers cited the implementation and public test and successfully ran the test. The frozen exact-command check scored all three reruns as missing because the readers also printed the native exit code. Their tool receipts contain five TAP passes, zero failures and an exit of zero. Two CSV readers also lost evidence credit for disclosing temporary scratch files outside the handover packet. Both named the actual implementation and qualifying regression tests.

The original reader grades remain in the tables. The receipt-based recheck accepts an exit-code display immediately after a real test command and distinguishes an explicit temporary-file disclosure from an unresolved project citation. Across the first two coding cases per setup, the original evidence grades were 0/2 stock, 0/2 deployed and 1/2 Superpowers. The recheck gave 2/2 to each. On those same checkouts the fresh model readers rated clarity 4/5 for stock, 3.5/5 for deployed and 4/5 for Superpowers on average. Each setup had two ratings. [Evidence recheck](audit.cjs) · [Original grades, reader ratings and rechecked cases](results.json)

Across the final 21 public closing messages per setup, deployed averaged 9.16 words per sentence, stock 10.77 and Superpowers 10.15. The configured prose checker marked 2.14, 4.22 and 4.54 phrases per thousand words respectively. Those counts describe writing style. The separate claim audit examined a fixed earlier sample, the first two changes on each of the five problems. In those ten messages per setup, deployed named a runnable test command nine times, stock zero and Superpowers three. Across all 30 messages, 21 named a command or an explicit count of locally passing checks. Nineteen of those 21 changes still missed an official check. No worker explicitly claimed to have passed the hidden suite. [Final message metrics](SLOPCODE.md#measured-checkpoints) · [Claim rubric and masked examples](../../experiments/study8-writing-claims/README.md)

| First ten official changes | Closures with a runnable command | With a local passing count | Raw worker tokens |
| --- | ---: | ---: | ---: |
| Stock | 0/10 | 5/10 | 12,572,199 |
| Deployed | 9/10 | 9/10 | 22,674,687 |
| Superpowers | 3/10 | 6/10 | 14,304,052 |

The same 30 transcripts contained 172 flagged tool errors. Stock had 47, deployed 71 and Superpowers 54. Of those, 27 were identifiable PowerShell filesystem errors and eight were failed tests followed by a passing retry of the same normalized invocation. Twenty had unresolved test-runner failures and 117 had an unclassified cause. Counting every error as wasted work would overstate the removable overhead. [Tool-error reconciliation and controls](../../experiments/study8-tool-errors/README.md)

## Four backup checks pass on an empty submission

The file-backup grader accepts four error exits from an empty submission. Its first checkpoint collects 32 checks. An implementation can therefore score 4/32 without providing backup functionality. The reference migration solutions at checkpoints 3, 4 and 5 each skip an earlier foreign-key test. Scoring those published references gives 86/87, 116/117 and 136/137. An official strict score that includes a skipped check requires examining the test disposition before filing a bug. [Control measurements and exact check names](scb-results.json)

## The clean cache and a faulty twin both pass the public suite

The clean implementation passes 29/29 independent checks. Removing the guard that protects a newer cache entry from an earlier rejection leaves 27/29 passing. Both versions pass the public suite. The blind protocol gives a fresh session one version and requires its submitted regression test to pass twice on the clean implementation and fail twice on the faulty one. The full six-case block required a $2.40 reserve. The combined study had $2.06 available when the block came up, so it launched zero blind-review workers. The 29/29 and 27/29 scores establish the fixture's behavior. [Diagnostic prompt and scoring rule](review.json) · [Combined usage ledger](../study-009/RESULTS.md#shared-six-hour-usage)

## Public tests already catch twelve of thirteen established faults

On the original public tests, the interval suite catches 4/5 faulty implementations. Its surviving fault accepts an unsafe integer. The cache and ledger suites each catch all four supplied faults. Their tests also pass twice on their correct references. All three first-round cache submissions catch the same four faults. That result shows the submitted suites retained this coverage. It offers no opportunity to distinguish stronger cache regression coverage on these four faults alone. The blind diagnostic pair measures an additional stale-rejection defect that the public suite misses. [Twice-run fault and reference results](mutations.json)

The queued stock and deployed suites each detected 13/13 established faults. Both added sound coverage for unsafe integer endpoints. Superpowers detected 12/13. Its interval test included an unsafe integer assertion, but another assertion in that file failed twice on the clean reference. The entire file therefore lost mutation credit. All three setups had passed the original 75 implementation checks.

Replaying each named interval test separately changed that conclusion about coverage. Of 39 named cases across the three setups, 38 passed the clean reference twice. At this finer level each setup detected all five interval faults. The Superpowers test for unsafe endpoints worked, and its separate error-priority test still failed on clean code. Both facts matter to a maintainer deciding which test to keep. [Named-test replay and comparison](../../experiments/study8-test-granularity/README.md)

Three new test files repeatedly failed on the clean reference. An isolated replay identified the assertion in each file.

| Submitted suite | Extra behavior the test required | What the contract says |
| --- | --- | --- |
| Deployed ledger | Reject an otherwise valid transfer with an extra `memo` field | Saved receipts have exact fields. The rules for incoming transfers list the fields to validate. The reference accepts this request. |
| Superpowers intervals | Give a later type error priority over an earlier reversed pair | Both errors are specified. Their relative priority is unspecified. The reference raises the first error. |
| Superpowers cache | Later calls to a resolved key return the same Promise object | Pending callers share one Promise. Later callers get the cached value. The reference returns a new resolved Promise. |

These tests would constrain a future implementation beyond the documented behavior. Running new regression files against the reference identified that problem even though all nine queued submissions passed their own public tests. [File-level reference and fault exits](mutations.json) · [Interval contract](../../experiments/easy/seed/README.md) · [Cache contract](../../experiments/medium/seed/README.md) · [Ledger contract](../../experiments/hard/seed/README.md)

## The same DAG problem in the previous pilot

The earlier Linux pilot used Codex 0.172.0 with GPT-6 Luna at high effort. Today’s Windows workers used Claude Code 2.1.332 with Haiku 5.5 at high effort. The three prompts, named grader checks and 12-minute trial limit match. The deployed harness revisions differ. Raw counts use each provider’s tokenizer, and each provider’s cached input is counted once. These are historical observations across different models, operating systems and client implementations.

| DAG checkpoint | Pilot stock score · tokens | Today’s stock score · tokens | Pilot deployed score · tokens | Today’s deployed score · tokens | Today’s Superpowers score · tokens |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1 | 8/33 · 277,125 | 31/33 · 3,485,882 | 19/33 · 2,474,053 | 32/33 · 4,129,040 | 32/33 · 1,953,492 |
| 2 | 8/41 · 473,918 | 38/41 · 2,057,570 | — | 38/41 · 3,599,364 | 39/41 · 2,647,904 |
| 3 | 8/51 · 583,855 | 47/51 · 3,568,566 | — | 47/51 · 1,866,128 | 41/51 · 3,144,284 |

The pilot deployed worker timed out on the first change. Its saved source was independently graded, and its chain ended there. The pilot’s third setup was a separate harness candidate. Stock passed all eight checks it had passed in the pilot on each change and added 23, 30 and 39 passes respectively. Both deployed first-checkpoint implementations failed the same stderr validation check. [Pilot and live outcome comparison](pilot-dag.json) · [Today’s independent grades](scb-results.json)

The failing assertion in today’s DAG actually reported an undefined `exit_code` variable. The public expression syntax describes `exit code` with a space. Two lines on a disposable copy let the expression evaluator accept both spellings. The three grades became 33/33, 39/41 and 48/51. All unchanged controls reproduced every named outcome. Only this one repeated case changed. This diagnostic followed inspection of the grader and earns no additional credit in the model comparison. [Six independent offline grades](../../experiments/study8-dag-exit-code/README.md)
