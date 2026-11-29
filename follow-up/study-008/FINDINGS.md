# What the benchmark exposed

## Database migration makes a like-for-like simplicity comparison possible

All three first-checkpoint submissions passed the same 39/39 official checks. Stock left 492 implementation lines and no test file. Deployed left 322 implementation lines and 258 test lines. Superpowers left 398 implementation lines and 390 test lines. The corresponding raw token totals were 850,124, 2,451,979 and 1,513,059. On this one change, stock used the fewest tokens, deployed produced the shortest implementation, and Superpowers left the largest test suite by line count. Test length alone does not show which defects a suite can catch. [Per-checkpoint source hashes, quality scores and independent grades](scb-results.json)

On the next change, stock and deployed each passed 59/62 checks. Every named test had the same outcome for both. Superpowers passed 54/62. Deployed added 123 production lines and deleted two. Stock added 180 and deleted two. Deployed edited three existing functions and added ten, compared with two and nine for stock. Shorter code carried forward with less line churn on this change. The experiment measured no human maintenance time. [Migration diff and reproducible counts](../../experiments/study8-migration-maintenance/README.md)

## All three ETL implementations accepted a missing source column

On checkpoint 1, the dataset contained `id` and `price`, and the pipeline asked to rename `cost` to `price`. All three implementations reported success and exited 0. The official check expects a missing-column error and exit 1. Regrading a fresh copy of each saved snapshot reproduced the failure. Stock and Superpowers passed 38/41 checks and deployed passed 40/41. The published reference passed 41/41. This gives a small regression test that improves all three implementations. [Checkpoint scores, repeated checks and source hashes](scb-results.json) · [Pinned ETL specification](https://github.com/gabeorlanski/scb-problems/blob/9cd9ca3a51c3d3e2a99d2488a25baf73a2204451/etl_pipeline/checkpoint_1.md)

## A configuration example disagrees with the merge rule

All three setups passed the same 15/25 checks on the first configuration checkpoint. In the `happy_path_layers` case, each output omitted `resources.profile`. The official grader expected `standard`, inherited from the defaults file. The published rules require merging nested maps. The worked example supplies `profile: standard` in defaults and omits it from the displayed output. A maintainer can remove that ambiguity by adding the missing profile to the example and testing a defaulted key alongside a sibling override. The deployed submission passed 28 of its own tests before the official run caught this case. [Named outcomes and local test evidence](scb-results.json) · [Pinned specification and example](https://github.com/gabeorlanski/scb-problems/blob/9cd9ca3a51c3d3e2a99d2488a25baf73a2204451/layered_config_synthesizer/checkpoint_1.md)

On the second configuration change, three previously passing tests changed to failed for each setup. Running each *previous* implementation against the second grader reproduced all three failures. The affected cases cover defaults, duplicate base keys and YAML anchors. Comparing only the old score with the new score would have misclassified nine test outcomes as newly introduced code regressions. [Same-grader comparisons and snapshot hashes](scb-results.json)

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

For these three jobs, the simplest durable handover was one queue file linked from the README. The numerical steering case above tests a different requirement, including what the worker does when the owner changes the queue mid-run. [Queue scores and reader receipts](scb-results.json) · [Audited shell invocations](queued-reader-audit.json)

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

The delivery cursor records the full set of changes after writing a truncated message. Keeping undelivered changes pending, or giving the latest instruction priority, is worth testing against this replay. Acceptance would require the latest instruction to reach the active worker within two normal tool boundaries, with unchanged boards still contributing zero bytes. This tests delivery and message size. It does not estimate token savings. [Replay](context-replay.cjs) · [Two runs with automatic delivery on and two with it off](context-results.json) · [Delivery cursor](../../harness/task-system/board-context.js)

An independent prototype delivered the latest steer on the first call, retained the rest for later calls and delivered all eight in four calls (2,737 bytes total). The same fixture took one call and 2,269 bytes with a larger limit. Unchanged boards still added zero bytes. The replay also surfaced a dropped cancellation in the deployed version. Giving cancellations and the newest instruction priority delivered both on the first call in the prototype. The published small model probe leaves open how often a worker obeys the delivered instruction. [Variant measurements and model probes](../claude-newest-steer/README.md)

## Reader grades can punish an accurate handover

All three cache readers cited the implementation and public test and successfully ran the test. The frozen exact-command check scored all three reruns as missing because the readers also printed the native exit code. Their tool receipts contain five TAP passes, zero failures and an exit of zero. Two CSV readers also lost evidence credit for disclosing temporary scratch files outside the handover packet. Both named the actual implementation and qualifying regression tests.

The original reader grades remain in the tables. The receipt-based recheck accepts an exit-code display immediately after a real test command and distinguishes an explicit temporary-file disclosure from an unresolved project citation. Across the first two coding cases per setup, the original evidence grades were 0/2 stock, 0/2 deployed and 1/2 Superpowers. The recheck gave 2/2 to each. [Evidence recheck](audit.cjs) · [Original grades and rechecked cases](results.json)

On the first ten matched official changes, deployed workers named a runnable test command in nine closing messages, against zero for stock and three for Superpowers. Across all 30 messages, 21 named a command or an explicit count of locally passing checks. Nineteen of those 21 changes still missed an official check. No worker explicitly claimed to have passed the hidden suite. A checkable local result gives a maintainer a useful next action even when the external grader finds a defect. [Claim rubric, ten masked examples and token totals by setup](../../experiments/study8-writing-claims/README.md)

| First ten official changes | Closures with a runnable command | With a local passing count | Raw worker tokens |
| --- | ---: | ---: | ---: |
| Stock | 0/10 | 5/10 | 12,572,199 |
| Deployed | 9/10 | 9/10 | 22,674,687 |
| Superpowers | 3/10 | 6/10 | 14,304,052 |

The same 30 transcripts contained 172 flagged tool errors. Stock had 47, deployed 71 and Superpowers 54. Of those, 27 were identifiable PowerShell filesystem errors and eight were failed tests followed by a passing retry of the same normalized invocation. Twenty had unresolved test-runner failures and 117 had an unclassified cause. Counting every error as wasted work would overstate the removable overhead. [Tool-error reconciliation and controls](../../experiments/study8-tool-errors/README.md)

## Four backup checks pass on an empty submission

The file-backup grader accepts four error exits from an empty submission. Its first checkpoint collects 32 checks. An implementation can therefore score 4/32 without providing backup functionality. The reference migration solutions at checkpoints 3, 4 and 5 each skip an earlier foreign-key test. Scoring those published references gives 86/87, 116/117 and 136/137. An official strict score that includes a skipped check requires examining the test disposition before filing a bug. [Control measurements and exact check names](scb-results.json)

## The clean cache and a faulty twin both pass the public suite

The clean implementation passes 29/29 independent checks. Removing the guard that protects a newer cache entry from an earlier rejection leaves 27/29 passing. Both versions pass the public suite. A diagnostician must account for overlapping generations to produce a test that distinguishes them. The blind comparison uses fresh sessions and the same prompt for both versions. [Diagnostic prompt and scoring rule](review.json)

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
