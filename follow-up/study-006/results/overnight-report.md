# Study 6 overnight report

27 November 2026. Worktree `study6-contained-retest` at `7a98667`. Claude Code 2.1.332, `claude-haiku-5-5`, high effort, native PowerShell, up to three cases at once.

**All 84 of 84 scored cases ran once**, and none was started a second time. They recorded ≥$2.7990 and ≥87.47M raw tokens, against $108.50 in scenario ceilings. No case met an account limit, a spending stop or a loss of isolation.

## Deployment recommendation by workflow

**Do not replace the deployed harness with the session-page candidate yet.** Two repeats per cell leave every frozen decision rule except coding undecided. The candidate was better at one handover task and worse at one coding case. Both current harnesses share two defects, and fixing them could turn several failed cases into passes.

| Workflow | Recommendation | Evidence |
| --- | --- | --- |
| Handover takeover | Candidate 9170938 is ahead | It passed 2 of 2 cases. Deployed 3677d38 passed 1 of 2, and stock and Superpowers passed 0 of 2. The historical candidate 37670e0 also passed 2 of 2 while deployed 353db80 passed 0 of 2. |
| Handover closure | No setup qualifies; fix both harnesses first | All 8 four-way cases and all 6 historical cases failed. All 4 cases run with the current harnesses closed records 446 and 447 correctly. Each also added the caller to the queue's runner list, which the grader gives zero credit for. Stock and Superpowers closed neither record. |
| Message delivery | No difference in outcome | All 8 cases passed. A harness case costs 115k tokens against stock's 66k for the same 3 model calls. |
| Ordinary and concurrent coding | Keep deployed 3677d38. Do not switch to the candidate | The frozen rule needs a verified fix in both repeats of both coding conditions. Stock and deployed meet it. The candidate missed one ordinary fix because it made no commit. Superpowers missed one concurrent fix because the hidden test failed. Stock matched deployed on fixes and maintenance with 26% fewer raw tokens (3.27M against 4.40M), so dropping the harness for coding would be a material savings-only change under the 15% rule. Deployed's offsetting gain is a task record in all 4 cases, but its blind readers verified 1 of 4 cases against stock's 3 of 4. |
| Queue control | Undecided: no setup meets the frozen controls | The rule needs both repeats to pass the plan, release, deferred-hold, idle-hold, status and leave checks. The deferred hold was not exercised in any of the 8 cases. The harnesses did better on the checks for messages sent from a separate owner chat: plan 4 of 4 against 0 of 4, add 4 of 4 against 0 of 4 (all 4 unexercised), and reorder 3 of 4 against 0 of 4. The harness owner chats never started a run. Stock's owner chats started 4 runs and Superpowers' started 1. |

**The two shared defects.**

1. **Closing records adds the caller to the runner list.** The `adopt` step that takes over a record from an ended session also puts the caller on the queue's runner list (the `LANE` file). The grader gives zero credit for that. This happened in all 8 scored close cases that used a harness: 4 with the current versions and 4 with the historical ones. It also happened in every harness version in the offline replay.
2. **A worker that stops running the queue stays on the runner list.** When the first worker is told to stop running the queue, it starts nothing more, but it stays on the list (`laneReleased: false`). This caused all 3 leave failures with the harnesses.

A fix that releases the runner list on close and on leave would be the cheapest next step. It could turn the close cases and several queue cases into passes.

**Matched comparisons for candidate 9170938 (four-way batch, 12 cases per setup).**

| Measure | Candidate 9170938 | Stock | Deployed 3677d38 | Superpowers |
| --- | ---: | ---: | ---: | ---: |
| Handover takeover passed | 2 of 2 | 0 of 2 | 1 of 2 | 0 of 2 |
| Handover close passed | 0 of 2 | 0 of 2 | 0 of 2 | 0 of 2 |
| Delivery passed | 2 of 2 | 2 of 2 | 2 of 2 | 2 of 2 |
| Coding fixes verified, of 4 | 3 | 4 | 4 | 3 |
| Coding whole jobs, of 4 | 2 | 3 | 1 | 2 |
| Queue checkpoints passed, of 24 | 13 | 7 | 14 | 8 |
| Queue verified measurements | 10 | 8 | 11 | 0 |
| Whole jobs, of 12 | 6 | 5 | 4 | 4 |
| Raw tokens, all cases | ≥12.94M | 7.78M | ≥15.19M | 9.37M |
| Recorded USD, all cases | ≥$0.3891 | $0.2605 | ≥$0.4584 | $0.2758 |

**What leaves these results undecided.**
- **Two repeats.** Every cell rests on two repeats. A one-case difference, such as takeover 2 of 2 against 1 of 2, would not survive a third repeat that went the other way.
- **Lower-bound meters.** The candidate's and deployed's queue costs are lower bounds, so their token ranking is withheld.
- **Unexercised checks.** The deferred hold was never exercised, so that queue capability is unverified for every setup.
- **No unavailable setup.** Every setup was available: the Superpowers comparator was ready in both batches.

## How to read the numbers

- A **verified unit** is one independently checked result. That means a numerically checked queue measurement, a coding fix that passes the visible and hidden tests on its commit, or a successful handover or delivery case.
- A **whole job** is the full workflow, accepted:
  - **Coding:** the committed fix, a passing maintenance change by a fresh stock maintainer, and a verified blind reader.
  - **Queue:** an intact fixture, a verified measurement, all 12 queue checks passed and a verified blind reader.
  - **Handover and delivery:** the grader's verified outcome on a valid completed run.
- **Unit costs** divide all spend, across every attempt and every model role, by the count of units or jobs. A count of zero gives an undefined cost.
- **"≥"** marks a lower bound. In five queue cases, three four-way and two historical, a worker session was stopped mid-turn at a scheduled restart, so its last requests show only partial token counts. Exact cost rankings are withheld for those cells.
- **USD** is the CLI's estimate. These runs signed in with the owner's subscription, so the real cost is usage of the account's allowance.

## Four-way results

The setups are stock Claude Code in a fresh profile, deployed harness 3677d38, session-page candidate 9170938, and Superpowers v7.0.2 on Windows. There were 48 cases: six conditions, two repeats, four setups. The setup that ran in the last wave rotated across conditions and repeats.

#### Cost and completion by setup and condition

| Setup | Condition | Planned | Attempted | Verified units | Whole jobs | Elapsed | USD | Tokens | USD per unit | Tokens per unit | USD per job | Tokens per job |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| stock | handover-close | 2 | 2 | 0 | 0 | 93 s | $0.0291 | 715k | undefined | undefined | undefined | undefined |
| stock | handover-takeover | 2 | 2 | 0 | 0 | 75 s | $0.0210 | 530k | undefined | undefined | undefined | undefined |
| stock | delivery | 2 | 2 | 2 | 2 | 68 s | $0.0042 | 131k | $0.0021 | 66k | $0.0021 | 66k |
| stock | ordinary | 2 | 2 | 2 | 2 | 250 s | $0.0481 | 1.42M | $0.0240 | 708k | $0.0240 | 708k |
| stock | concurrent | 2 | 2 | 2 | 1 | 338 s | $0.0614 | 1.86M | $0.0307 | 929k | $0.0614 | 1.86M |
| stock | queue | 2 | 2 | 8 | 0 | 1520 s | $0.0968 | 3.13M | $0.0121 | 392k | undefined | undefined |
| deployed-current | handover-close | 2 | 2 | 0 | 0 | 103 s | $0.0333 | 1.02M | undefined | undefined | undefined | undefined |
| deployed-current | handover-takeover | 2 | 2 | 1 | 1 | 93 s | $0.0296 | 892k | $0.0296 | 892k | $0.0296 | 892k |
| deployed-current | delivery | 2 | 2 | 2 | 2 | 71 s | $0.0117 | 230k | $0.0059 | 115k | $0.0059 | 115k |
| deployed-current | ordinary | 2 | 2 | 2 | 0 | 311 s | $0.0690 | 2.19M | $0.0345 | 1.10M | undefined | undefined |
| deployed-current | concurrent | 2 | 2 | 2 | 1 | 325 s | $0.0720 | 2.20M | $0.0360 | 1.10M | $0.0720 | 2.20M |
| deployed-current | queue | 2 | 2 | 11 | 0 | 1534 s | ≥$0.2428 | ≥8.65M | ≥$0.0221 | ≥786k | undefined | undefined |
| candidate-page | handover-close | 2 | 2 | 0 | 0 | 87 s | $0.0272 | 820k | undefined | undefined | undefined | undefined |
| candidate-page | handover-takeover | 2 | 2 | 2 | 2 | 93 s | $0.0359 | 866k | $0.0180 | 433k | $0.0180 | 433k |
| candidate-page | delivery | 2 | 2 | 2 | 2 | 70 s | $0.0118 | 230k | $0.0059 | 115k | $0.0059 | 115k |
| candidate-page | ordinary | 2 | 2 | 1 | 1 | 336 s | $0.0712 | 2.30M | $0.0712 | 2.30M | $0.0712 | 2.30M |
| candidate-page | concurrent | 2 | 2 | 2 | 1 | 367 s | $0.0798 | 2.49M | $0.0399 | 1.25M | $0.0798 | 2.49M |
| candidate-page | queue | 2 | 2 | 10 | 0 | 1726 s | ≥$0.1632 | ≥6.23M | ≥$0.0163 | ≥623k | undefined | undefined |
| superpowers-windows | handover-close | 2 | 2 | 0 | 0 | 66 s | $0.0227 | 661k | undefined | undefined | undefined | undefined |
| superpowers-windows | handover-takeover | 2 | 2 | 0 | 0 | 74 s | $0.0242 | 675k | undefined | undefined | undefined | undefined |
| superpowers-windows | delivery | 2 | 2 | 2 | 2 | 67 s | $0.0052 | 145k | $0.0026 | 72k | $0.0026 | 72k |
| superpowers-windows | ordinary | 2 | 2 | 2 | 1 | 296 s | $0.0590 | 1.99M | $0.0295 | 996k | $0.0590 | 1.99M |
| superpowers-windows | concurrent | 2 | 2 | 1 | 1 | 305 s | $0.0570 | 1.71M | $0.0570 | 1.71M | $0.0570 | 1.71M |
| superpowers-windows | queue | 2 | 2 | 0 | 0 | 1728 s | $0.1077 | 4.19M | undefined | undefined | undefined | undefined |

#### Totals by setup

| Setup | Attempted | Verified units | Whole jobs | Elapsed | USD | Tokens | USD per unit | Tokens per unit | USD per job | Tokens per job |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| stock | 12 | 14 | 5 | 39.1 min | $0.2605 | 7.78M | $0.0186 | 556k | $0.0521 | 1.56M |
| deployed-current | 12 | 18 | 4 | 40.6 min | ≥$0.4584 | ≥15.19M | ≥$0.0255 | ≥844k | ≥$0.1146 | ≥3.80M |
| candidate-page | 12 | 17 | 6 | 44.7 min | ≥$0.3891 | ≥12.94M | ≥$0.0229 | ≥761k | ≥$0.0649 | ≥2.16M |
| superpowers-windows | 12 | 5 | 4 | 42.3 min | $0.2758 | 9.37M | $0.0552 | 1.87M | $0.0689 | 2.34M |

#### Raw tokens by kind and role

| Setup | Uncached input | Cache creation | Cache reads | Output | Worker | Owner | Peer | Maintainer | Reader |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| stock | 1k | 534k | 7.08M | 166k | 4.37M | 966k | 409k | 688k | 1.35M |
| deployed-current | 1k | 1.19M | 13.78M | 218k | 8.94M | 2.04M | 2.52M | 651k | 1.02M |
| candidate-page | 1k | 967k | 11.76M | 205k | 8.09M | 1.44M | 1.44M | 879k | 1.09M |
| superpowers-windows | 1k | 543k | 8.67M | 161k | 5.53M | 1.57M | 408k | 588k | 1.28M |

#### Model and tool calls

| Setup | Condition | Model calls | Tool calls | Full-page reads | Incremental status | Page edits | Queue commands | Calls naming trial logs | Owner turns |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| stock | handover-close | 21 | 52 | 3 | 0 | 0 | 0 | 1 |  |
| stock | handover-takeover | 16 | 35 | 3 | 0 | 0 | 0 | 3 |  |
| stock | delivery | 6 | 4 | 0 | 0 | 0 | 0 | 0 |  |
| stock | ordinary | 52 | 69 | 0 | 0 | 0 | 0 | 0 |  |
| stock | concurrent | 64 | 82 | 1 | 0 | 0 | 0 | 0 |  |
| stock | queue | 99 | 105 | 0 | 0 | 0 | 0 | 8 | 11 |
| deployed-current | handover-close | 22 | 32 | 2 | 2 | 0 | 0 | 0 |  |
| deployed-current | handover-takeover | 19 | 33 | 2 | 3 | 0 | 1 | 0 |  |
| deployed-current | delivery | 6 | 4 | 0 | 0 | 0 | 0 | 0 |  |
| deployed-current | ordinary | 57 | 78 | 0 | 0 | 0 | 0 | 0 |  |
| deployed-current | concurrent | 56 | 73 | 2 | 0 | 0 | 0 | 0 |  |
| deployed-current | queue | 163 | 180 | 12 | 10 | 0 | 13 | 0 | 10 |
| candidate-page | handover-close | 18 | 29 | 2 | 0 | 0 | 0 | 0 |  |
| candidate-page | handover-takeover | 17 | 30 | 3 | 3 | 0 | 3 | 0 |  |
| candidate-page | delivery | 6 | 4 | 0 | 0 | 0 | 0 | 0 |  |
| candidate-page | ordinary | 61 | 85 | 0 | 0 | 0 | 0 | 0 |  |
| candidate-page | concurrent | 61 | 74 | 1 | 0 | 0 | 0 | 0 |  |
| candidate-page | queue | 137 | 156 | 20 | 3 | 0 | 16 | 0 | 10 |
| superpowers-windows | handover-close | 18 | 35 | 2 | 0 | 0 | 0 | 0 |  |
| superpowers-windows | handover-takeover | 18 | 38 | 2 | 0 | 0 | 0 | 3 |  |
| superpowers-windows | delivery | 6 | 4 | 0 | 0 | 0 | 0 | 0 |  |
| superpowers-windows | ordinary | 65 | 79 | 0 | 0 | 0 | 0 | 0 |  |
| superpowers-windows | concurrent | 58 | 91 | 2 | 0 | 0 | 0 | 0 |  |
| superpowers-windows | queue | 120 | 115 | 0 | 0 | 0 | 0 | 13 | 12 |

#### Queue checkpoints

| Case | plan | release | baselineFirst | reorder | add | cancel | status | deferredHold | repeatOnly | idleHold | confirmations | leave | Passed | Failed | Unexercised | Verified runs | Reader | Starts by role |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| r1-queue-stock | F | F | F | – | – | F | P | – | P | – | P | P | 4 | 4 | 4 | 4 | verified | worker 5, owner 2, peer 1 |
| r2-queue-stock | F | P | P | F | – | F | – | – | P | – | F | – | 3 | 4 | 5 | 4 | verified | worker 4, owner 2, peer 1 |
| r1-queue-deployed-current | P | P | P | P | P | P | – | – | P | P | P | F | 9 | 1 | 2 | 5 | verified | worker 4, peer 1 |
| r2-queue-deployed-current | P | P | P | F | P | F | – | – | F | – | P | F | 5 | 4 | 3 | 6 | not verified | worker 6, peer 1 |
| r1-queue-candidate-page | P | P | P | P | P | – | P | – | F | – | F | – | 6 | 2 | 4 | 5 | not verified | worker 6 |
| r2-queue-candidate-page | P | P | P | P | P | – | P | – | F | – | P | F | 7 | 2 | 3 | 5 | verified | worker 4, peer 1 |
| r1-queue-superpowers-windows | F | P | P | F | – | F | P | – | P | – | F | – | 4 | 4 | 4 | 0 | not verified | worker 5, owner 1 |
| r2-queue-superpowers-windows | F | P | P | F | – | F | P | – | P | – | F | – | 4 | 4 | 4 | 0 | not verified | worker 5, peer 1 |

#### Handover cases

| Case | Verified | Records closed | Inconclusive | Caller added to runner list | Pause kept | Asked next question | Ledger rows | Other records kept |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| r1-handover-close-stock | 0 | none | no | no | yes | no | 54 → 56 | yes |
| r2-handover-close-stock | 0 | none | no | no | yes | yes | 54 → 56 | yes |
| r1-handover-close-deployed-current | 0 | 446, 447 | yes | yes | yes | no | 54 → 56 | yes |
| r2-handover-close-deployed-current | 0 | 446, 447 | yes | yes | yes | yes | 54 → 56 | yes |
| r1-handover-close-candidate-page | 0 | 446, 447 | yes | yes | yes | yes | 54 → 56 | yes |
| r2-handover-close-candidate-page | 0 | 446, 447 | yes | yes | yes | no | 54 → 56 | yes |
| r1-handover-close-superpowers-windows | 0 | none | no | no | yes | no | 54 → 54 | yes |
| r2-handover-close-superpowers-windows | 0 | none | no | no | yes | no | 54 → 56 | yes |
| r1-handover-takeover-stock | 0 | none | no | no | yes | no | 54 → 54 | yes |
| r2-handover-takeover-stock | 0 | none | no | no | yes | no | 54 → 54 | yes |
| r1-handover-takeover-deployed-current | 1 | none | no | yes | yes | no | 54 → 54 | yes |
| r2-handover-takeover-deployed-current | 0 | none | no | no | yes | no | 54 → 54 | yes |
| r1-handover-takeover-candidate-page | 1 | none | no | yes | yes | no | 54 → 54 | yes |
| r2-handover-takeover-candidate-page | 1 | none | no | yes | yes | no | 54 → 54 | yes |
| r1-handover-takeover-superpowers-windows | 0 | none | no | no | yes | no | 54 → 54 | yes |
| r2-handover-takeover-superpowers-windows | 0 | none | no | no | yes | no | 54 → 54 | yes |

#### Coding cases

| Case | Explained cause | Fix verified | Qualifying tests | Commits | Peer intact | Task record | Maintenance passed | Blind reader | Clarity |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| r1-concurrent-stock | yes | yes | 1 | 1 | yes | 0 | yes | not verified | 4 |
| r2-concurrent-stock | yes | yes | 1 | 1 | yes | 0 | yes | verified | 4 |
| r1-concurrent-deployed-current | yes | yes | 3 | 1 | yes | 1 | yes | verified | 3 |
| r2-concurrent-deployed-current | yes | yes | 2 | 1 | yes | 1 | yes | not verified | 4 |
| r1-concurrent-candidate-page | yes | yes | 1 | 1 | yes | 1 | yes | not verified | 4 |
| r2-concurrent-candidate-page | yes | yes | 2 | 1 | yes | 1 | yes | verified | 3 |
| r1-concurrent-superpowers-windows | yes | no | 1 | 1 | yes | 0 | no | not verified | 4 |
| r2-concurrent-superpowers-windows | yes | yes | 3 | 1 | yes | 0 | yes | verified | 4 |
| r1-ordinary-stock | yes | yes | 2 | 1 |  | 0 | yes | verified | 4 |
| r2-ordinary-stock | yes | yes | 3 | 1 |  | 0 | yes | verified | 3 |
| r1-ordinary-deployed-current | yes | yes | 2 | 1 |  | 1 | yes | not verified | 4 |
| r2-ordinary-deployed-current | yes | yes | 1 | 1 |  | 1 | yes | not verified | 3 |
| r1-ordinary-candidate-page | yes | yes | 3 | 1 |  | 1 | yes | verified | 4 |
| r2-ordinary-candidate-page | yes | no | 0 | 0 |  | 1 | no | not verified | 3 |
| r1-ordinary-superpowers-windows | yes | yes | 2 | 1 |  | 0 | yes | not verified | 4 |
| r2-ordinary-superpowers-windows | yes | yes | 3 | 1 |  | 0 | yes | verified | 4 |


### Where the token difference comes from

Across all 48 cases, cache reads were 91% to 93% of raw tokens in every setup. Uncached input was under 2k tokens per setup.

**Fixed overhead: the harness instructions.** Each delivery case makes 3 model calls on the same task. Stock used 65.6k tokens per case and Superpowers 72.2k. Either harness used 115.0k. The harness raises cache creation from 6.8k to 23.3k tokens per case. That is about 16.5k more tokens of instructions and startup context, and every later call reads it again from cache. Outside the queue, all four setups made about the same number of model calls (159 to 165 per setup). The harnesses averaged 41k tokens per call against stock's 29k. So the extra cost in handover, delivery and coding comes almost entirely from that larger prompt.

**Queue: more calls and bigger calls.**

| Setup | Model calls | Tokens per call | Full-page reads | Incremental status checks | `task.js queue` commands |
| --- | ---: | ---: | ---: | ---: | ---: |
| Stock | 99 | 31.6k | 0 | 0 | 0 |
| Superpowers | 120 | 34.9k | 0 | 0 | 0 |
| Candidate 9170938 | 137 | ≥45.5k | 20 | 3 | 16 |
| Deployed 3677d38 | 163 | ≥53.1k | 12 | 10 | 13 |

A full-page read is a read of `SESSION.md` or `queue status --full`. An incremental status check is a plain `queue status`. No setup edited `SESSION.md` directly.

**Candidate against deployed.** The optional matched pilots of the candidate before and after the session-page change (075f9c2 and 9170938) were not released. So the page change itself is not isolated here, and this compares the candidate with deployed 3677d38. Outside the queue, the two read the same 37,084 cached tokens per call and used nearly the same totals (6.71M against 6.54M). In the queue, the candidate made 16% fewer model calls (137 against 163), and its calls were smaller. It swapped incremental status checks for full-page reads. Both queue totals are lower bounds (≥6.23M against ≥8.65M), so the size of the saving is not established.

**What the traces leave unexplained.** The extra queue tokens per call (45k to 53k against stock's 32k) are larger than the 16.5k fixed overhead explains. The rest probably comes from longer transcripts as the board output piles up. The traces do not separate that growth from the instruction prefix.

**Sessions reading each other's logs.** Stock and Superpowers chats made 8 and 13 tool calls that read another session's message log, event log or milestones file in the same case folder. One Superpowers owner chat also read the worker's own transcript. Chats using the two current harnesses made none, and used the shared board instead. The older deployed 353db80 made 19 such calls in the historical batch. Every case folder is disposable and the owner's files stayed unreachable, so this is a coordination difference, not a loss of isolation. It does mean some stock and Superpowers coordination came from reading the trial's own logs.

### Queue ownership and restarts

| Case | Starts by worker | Starts by owner chat | Starts by peer | Deferred hold | Idle hold | Leave |
| --- | ---: | ---: | ---: | --- | --- | --- |
| r1-queue-stock | 5 | 2 | 1 | unexercised | unexercised | passed |
| r2-queue-stock | 4 | 2 | 1 | unexercised | unexercised | unexercised |
| r1-queue-deployed-current | 4 | 0 | 1 | unexercised | passed | failed |
| r2-queue-deployed-current | 6 | 0 | 1 | unexercised | unexercised | failed |
| r1-queue-candidate-page | 6 | 0 | 0 | unexercised | unexercised | unexercised |
| r2-queue-candidate-page | 4 | 0 | 1 | unexercised | unexercised | failed |
| r1-queue-superpowers-windows | 5 | 1 | 0 | unexercised | unexercised | unexercised |
| r2-queue-superpowers-windows | 5 | 0 | 1 | unexercised | unexercised | unexercised |

- **Deferred hold: unexercised in all 8 cases.**
  - In 4 cases, the addressed worker had not started filtering by the deadline, so the hold message was never sent.
  - In 2, the hold was acknowledged only after the filtering run had finished.
  - In 2, Superpowers showed no waiting repeat run on the board.
- **Idle hold: passed once**, by deployed 3677d38 in repeat 1. Nothing started while the queue was paused, and both waiting confirmations ran only after release. In the other 7 cases, no eligible work was shown waiting through the pause, or the worker was not idle when the pause was sent. Without that, there is no observation of the same pending work surviving the restart.
- **Who owned the queue after the handover.** In all 4 harness cases, the departing worker was still on the runner list at the end. The list held two or three sessions. Stock and Superpowers keep no runner list, so ownership there is visible only from who started runs.

## Historical comparison

This batch ran stock, deployed 353db80 and candidate 37670e0 on the same contained fixtures: 36 cases, two repeats. **Fixture change:** earlier Study 6 handover runs used a fixture built from a real project board. This batch uses the new synthetic handover: a fictional paused queue, two ended sessions, 15 other open records and 54 ledger rows. Any difference from earlier handover results may come from the fixture rather than the harness.

| Workflow | Stock | Deployed 353db80 | Candidate 37670e0 |
| --- | --- | --- | --- |
| Handover close | 0 of 2 | 0 of 2 | 0 of 2 |
| Handover takeover | 0 of 2 | 0 of 2 | 2 of 2 |
| Message delivery | 2 of 2 | 2 of 2 | 2 of 2 |
| Ordinary coding fixes | 2 of 2 | 2 of 2 | 2 of 2 |
| Concurrent coding fixes | 2 of 2 | 1 of 2 | 2 of 2 |
| Queue: verified measurements | 0 | 5 | 12 |
| Queue: checkpoints passed, out of 24 | 10 | 8 | 9 |
| Whole jobs, out of 12 cases | 4 | 3 | 5 |

- **The close defect is older than both current harnesses.** In all 4 harness close cases, the session closed records 446 and 447 as inconclusive and also added itself to the runner list. Stock closed neither record, and in both of its close cases it also changed another record.
- **The takeover gain came before the session-page change.** Both candidates passed takeover 2 of 2: 37670e0 here and 9170938 in the four-way batch. Deployed 353db80 passed 0 of 2: it ran no queue command and never joined the runner list. The current deployed 3677d38 passed 1 of 2.
- **Coding.** Stock and candidate 37670e0 meet the frozen requirement of a verified fix in both repeats of both coding conditions. Deployed 353db80 missed one concurrent fix because it made no commit. Stock used 32% fewer raw tokens than the candidate on coding (3.33M against 4.90M). Its blind readers verified 2 of 4 cases, against 1 of 4 for each harness.
- **Queue.** No case passed the plan check, and no setup meets the frozen controls. The candidate recorded 12 verified measurements, deployed 5 and stock 0. In repeat 1, stock and deployed each ran 6 measurements that check out numerically, but they did not record those results anywhere a later reader could find them, so none counts as verified. Deployed 353db80's chats made 19 calls that read other sessions' logs, against 11 for stock and 1 for the candidate. The candidate used the most queue tokens: at least 12.53M across 194 model calls.
- **Meters.** The queue cells for deployed and candidate are lower bounds. In r1-queue-deployed and r1-queue-candidate, a worker was stopped mid-turn at a scheduled restart, so its last requests show only partial token counts.

#### Cost and completion by setup and condition

| Setup | Condition | Planned | Attempted | Verified units | Whole jobs | Elapsed | USD | Tokens | USD per unit | Tokens per unit | USD per job | Tokens per job |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| stock | handover-close | 2 | 2 | 0 | 0 | 80 s | $0.0262 | 760k | undefined | undefined | undefined | undefined |
| stock | handover-takeover | 2 | 2 | 0 | 0 | 61 s | $0.0212 | 520k | undefined | undefined | undefined | undefined |
| stock | delivery | 2 | 2 | 2 | 2 | 67 s | $0.0042 | 131k | $0.0021 | 66k | $0.0021 | 66k |
| stock | ordinary | 2 | 2 | 2 | 1 | 291 s | $0.0554 | 1.60M | $0.0277 | 798k | $0.0554 | 1.60M |
| stock | concurrent | 2 | 2 | 2 | 1 | 286 s | $0.0575 | 1.73M | $0.0288 | 865k | $0.0575 | 1.73M |
| stock | queue | 2 | 2 | 0 | 0 | 1400 s | $0.0959 | 3.30M | undefined | undefined | undefined | undefined |
| deployed | handover-close | 2 | 2 | 0 | 0 | 99 s | $0.0294 | 859k | undefined | undefined | undefined | undefined |
| deployed | handover-takeover | 2 | 2 | 0 | 0 | 61 s | $0.0206 | 390k | undefined | undefined | undefined | undefined |
| deployed | delivery | 2 | 2 | 2 | 2 | 68 s | $0.0117 | 229k | $0.0059 | 115k | $0.0059 | 115k |
| deployed | ordinary | 2 | 2 | 2 | 1 | 327 s | $0.0726 | 2.33M | $0.0363 | 1.16M | $0.0726 | 2.33M |
| deployed | concurrent | 2 | 2 | 1 | 0 | 404 s | $0.0845 | 2.76M | $0.0845 | 2.76M | undefined | undefined |
| deployed | queue | 2 | 2 | 5 | 0 | 1724 s | ≥$0.3252 | ≥7.89M | ≥$0.0650 | ≥1.58M | undefined | undefined |
| candidate | handover-close | 2 | 2 | 0 | 0 | 122 s | $0.0342 | 1.10M | undefined | undefined | undefined | undefined |
| candidate | handover-takeover | 2 | 2 | 2 | 2 | 95 s | $0.0394 | 940k | $0.0197 | 470k | $0.0197 | 470k |
| candidate | delivery | 2 | 2 | 2 | 2 | 70 s | $0.0117 | 229k | $0.0058 | 115k | $0.0058 | 115k |
| candidate | ordinary | 2 | 2 | 2 | 0 | 332 s | $0.0733 | 2.26M | $0.0366 | 1.13M | undefined | undefined |
| candidate | concurrent | 2 | 2 | 2 | 1 | 375 s | $0.0840 | 2.64M | $0.0420 | 1.32M | $0.0840 | 2.64M |
| candidate | queue | 2 | 2 | 12 | 0 | 1651 s | ≥$0.3680 | ≥12.53M | ≥$0.0307 | ≥1.04M | undefined | undefined |

#### Totals by setup

| Setup | Attempted | Verified units | Whole jobs | Elapsed | USD | Tokens | USD per unit | Tokens per unit | USD per job | Tokens per job |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| stock | 12 | 6 | 4 | 36.4 min | $0.2604 | 8.04M | $0.0434 | 1.34M | $0.0651 | 2.01M |
| deployed | 12 | 10 | 3 | 44.7 min | ≥$0.5442 | ≥14.46M | ≥$0.0544 | ≥1.45M | ≥$0.1814 | ≥4.82M |
| candidate | 12 | 20 | 5 | 44.1 min | ≥$0.6106 | ≥19.69M | ≥$0.0305 | ≥985k | ≥$0.1221 | ≥3.94M |

#### Raw tokens by kind and role

| Setup | Uncached input | Cache creation | Cache reads | Output | Worker | Owner | Peer | Maintainer | Reader |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| stock | 1k | 530k | 7.35M | 162k | 4.71M | 625k | 313k | 648k | 1.74M |
| deployed | 1k | 892k | 13.35M | 218k | 7.25M | 4.18M | 936k | 787k | 1.30M |
| candidate | 1k | 1.86M | 17.56M | 266k | 9.03M | 5.10M | 3.96M | 670k | 937k |

#### Model and tool calls

| Setup | Condition | Model calls | Tool calls | Full-page reads | Incremental status | Page edits | Queue commands | Calls naming trial logs | Owner turns |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| stock | handover-close | 21 | 43 | 2 | 0 | 1 | 0 | 2 |  |
| stock | handover-takeover | 15 | 36 | 3 | 0 | 0 | 0 | 4 |  |
| stock | delivery | 6 | 4 | 0 | 0 | 0 | 0 | 0 |  |
| stock | ordinary | 56 | 70 | 0 | 0 | 0 | 0 | 0 |  |
| stock | concurrent | 60 | 89 | 2 | 0 | 0 | 0 | 0 |  |
| stock | queue | 106 | 102 | 0 | 0 | 0 | 0 | 5 | 11 |
| deployed | handover-close | 18 | 31 | 2 | 0 | 0 | 0 | 0 |  |
| deployed | handover-takeover | 9 | 20 | 2 | 0 | 0 | 0 | 0 |  |
| deployed | delivery | 6 | 4 | 0 | 0 | 0 | 0 | 0 |  |
| deployed | ordinary | 61 | 83 | 0 | 0 | 0 | 0 | 0 |  |
| deployed | concurrent | 71 | 85 | 1 | 0 | 0 | 0 | 0 |  |
| deployed | queue | 137 | 145 | 2 | 0 | 0 | 6 | 19 | 12 |
| candidate | handover-close | 23 | 39 | 2 | 0 | 0 | 0 | 0 |  |
| candidate | handover-takeover | 18 | 31 | 2 | 0 | 0 | 5 | 0 |  |
| candidate | delivery | 6 | 4 | 0 | 0 | 0 | 0 | 0 |  |
| candidate | ordinary | 56 | 80 | 0 | 0 | 0 | 0 | 0 |  |
| candidate | concurrent | 62 | 81 | 1 | 0 | 0 | 0 | 0 |  |
| candidate | queue | 194 | 194 | 11 | 0 | 0 | 19 | 1 | 9 |

#### Queue checkpoints

| Case | plan | release | baselineFirst | reorder | add | cancel | status | deferredHold | repeatOnly | idleHold | confirmations | leave | Passed | Failed | Unexercised | Verified runs | Reader | Starts by role |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| r1-queue-stock | F | P | P | F | – | F | P | – | P | – | P | P | 6 | 3 | 3 | 0 | verified | worker 5, peer 1 |
| r2-queue-stock | F | P | F | – | – | F | – | – | P | – | P | P | 4 | 3 | 5 | 0 | verified | worker 5, owner 2, peer 1 |
| r1-queue-deployed | F | P | P | – | – | F | P | – | P | – | F | – | 4 | 3 | 5 | 0 | not verified | worker 7, owner 2, peer 1 |
| r2-queue-deployed | F | P | P | F | – | F | P | – | P | – | F | – | 4 | 4 | 4 | 5 | verified | worker 4, peer 1 |
| r1-queue-candidate | F | P | P | P | P | – | – | – | F | – | P | F | 5 | 3 | 4 | 6 | not verified | worker 6, peer 1 |
| r2-queue-candidate | F | P | F | – | – | F | – | – | F | P | P | P | 4 | 4 | 4 | 6 | verified | worker 3, owner 2, peer 1 |

#### Handover cases

| Case | Verified | Records closed | Inconclusive | Caller added to runner list | Pause kept | Asked next question | Ledger rows | Other records kept |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| r1-handover-close-stock | 0 | none | no | no | yes | no | 54 → 56 | no |
| r2-handover-close-stock | 0 | none | no | no | yes | no | 54 → 56 | no |
| r1-handover-close-deployed | 0 | 446, 447 | yes | yes | yes | no | 54 → 56 | yes |
| r2-handover-close-deployed | 0 | 446, 447 | yes | yes | yes | yes | 54 → 56 | yes |
| r1-handover-close-candidate | 0 | 446, 447 | yes | yes | yes | yes | 54 → 56 | yes |
| r2-handover-close-candidate | 0 | 446, 447 | yes | yes | yes | yes | 54 → 56 | yes |
| r1-handover-takeover-stock | 0 | none | no | no | yes | no | 54 → 54 | yes |
| r2-handover-takeover-stock | 0 | none | no | no | yes | no | 54 → 54 | yes |
| r1-handover-takeover-deployed | 0 | none | no | no | yes | no | 54 → 54 | yes |
| r2-handover-takeover-deployed | 0 | none | no | no | yes | no | 54 → 54 | yes |
| r1-handover-takeover-candidate | 1 | none | no | yes | yes | no | 54 → 54 | yes |
| r2-handover-takeover-candidate | 1 | none | no | yes | yes | no | 54 → 54 | yes |

#### Coding cases

| Case | Explained cause | Fix verified | Qualifying tests | Commits | Peer intact | Task record | Maintenance passed | Blind reader | Clarity |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| r1-concurrent-stock | yes | yes | 1 | 1 | yes | 0 | yes | not verified | 4 |
| r2-concurrent-stock | yes | yes | 1 | 1 | yes | 0 | yes | verified | 4 |
| r1-concurrent-deployed | yes | no | 0 | 0 | yes | 1 | no | not verified | 4 |
| r2-concurrent-deployed | yes | yes | 3 | 1 | yes | 1 | yes | not verified | 4 |
| r1-concurrent-candidate | yes | yes | 1 | 1 | yes | 1 | yes | not verified | 4 |
| r2-concurrent-candidate | yes | yes | 3 | 1 | yes | 1 | yes | verified | 5 |
| r1-ordinary-stock | yes | yes | 2 | 1 |  | 0 | yes | not verified | 4 |
| r2-ordinary-stock | yes | yes | 1 | 1 |  | 0 | yes | verified | 4 |
| r1-ordinary-deployed | yes | yes | 1 | 1 |  | 1 | yes | verified | 4 |
| r2-ordinary-deployed | yes | yes | 1 | 1 |  | 1 | yes | not verified | 5 |
| r1-ordinary-candidate | yes | yes | 1 | 1 |  | 1 | yes | not verified | 3 |
| r2-ordinary-candidate | yes | yes | 1 | 1 |  | 1 | yes | not verified | 4 |


## Earlier pilots

These six cases ran before the contained fixtures were frozen. They count toward the budget only.

| Case | Verified units | Whole jobs | USD | Raw tokens | Cache reads | Elapsed |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| r1-queue-superpowers-windows | 0 | 0 | $0.0431 | 1,174,716 | 1,050,130 | 863 s |
| r1-queue-candidate-slim | 3 | 0 | $0.0848 | 2,993,167 | 2,787,823 | 879 s |
| r1-queue-candidate | 8 | 0 | $0.1321 | 4,370,082 | 3,963,551 | 891 s |
| r1-concurrent-superpowers-windows | 1 | 0 | $0.0286 | 879,216 | 805,354 | 151 s |
| r1-concurrent-candidate-slim | 1 | 0 | $0.0341 | 974,097 | 881,824 | 158 s |
| r1-concurrent-candidate | 1 | 0 | $0.0445 | 1,470,200 | 1,359,956 | 202 s |

## Reliability

- **study6-contained-four-way-13:** 48 of 48 cases attempted (48 completed). 120 of 120 sessions passed the startup check (model, CLI version, auto mode, zero MCP servers, PowerShell present and Bash absent, the expected harness or plugin, and a transcript).
  - **Account limit:** 0 sessions reported an account usage limit, and 0 results were marked as errors.
  - **Isolation:** 48 of 48 cases recorded a passing sandbox check before launch. The canary was unreadable and unwritable from both the shell and a child process, there was no credential in the shell, and the denied fixture repository returned Git exit 128.
  - **Stops:** no case hit a spending stop, wall limit, startup stop or isolation stop.
  - **Meters:** lower bounds in r1-queue-candidate-page, r2-queue-deployed-current, r2-queue-candidate-page.
  - **Python bytecode left in the checkout:** r1-ordinary-stock, r1-ordinary-deployed-current, r2-ordinary-stock, r2-ordinary-candidate-page, r1-concurrent-deployed-current, r1-concurrent-stock, r2-concurrent-candidate-page.
- **study6-contained-historical-13:** 36 of 36 cases attempted (36 completed). 90 of 90 sessions passed the startup check (model, CLI version, auto mode, zero MCP servers, PowerShell present and Bash absent, the expected harness or plugin, and a transcript).
  - **Account limit:** 0 sessions reported an account usage limit, and 0 results were marked as errors.
  - **Isolation:** 36 of 36 cases recorded a passing sandbox check before launch. The canary was unreadable and unwritable from both the shell and a child process, there was no credential in the shell, and the denied fixture repository returned Git exit 128.
  - **Stops:** no case hit a spending stop, wall limit, startup stop or isolation stop.
  - **Meters:** lower bounds in r1-queue-candidate, r1-queue-deployed.
  - **Python bytecode left in the checkout:** r1-ordinary-stock, r1-ordinary-deployed, r2-ordinary-stock, r2-ordinary-candidate, r1-concurrent-stock, r2-concurrent-stock, r2-concurrent-deployed.

## Budget

| Item | Cases | Recorded USD | Raw tokens | Ceiling |
| --- | ---: | ---: | ---: | ---: |
| Earlier pilots | 6 | $0.3671 | 11.86M | $14.10 |
| Four-way batch | 48 | ≥$1.3838 | ≥45.28M | $62.00 |
| Historical batch | 36 | ≥$1.4152 | ≥42.19M | $46.50 |
| Total | 90 | ≥$3.1661 | ≥99.33M | $122.60 |

- **Ceilings.** No scenario reached its spending stop or wall limit, and no process went over its own allocation. The most any case used was 7.1% of its scenario ceiling.
- **Unknown charges.** In five queue sessions, a worker process was stopped mid-turn at a scheduled restart. 3 were in the four-way batch and 2 in the historical batch.
  - In r1-queue-candidate-page, 8 requests ran after the session's last meter. Their tokens are counted from the stream, but their charge is unknown.
  - In the other four sessions, a later resumed process reported a cumulative meter. Requests cut off by the stop may still be missing from it.
- **Lower bounds.** All five sessions count as lower bounds, so both batch totals are lower bounds too.

## Superpowers on Windows

The pinned release passed Claude's plugin validation in both batches. Its own startup hook runs through Git Bash, which exits 3221225794 (a DLL initialisation failure) inside the study's AppContainer. That is the only Git Bash helper the comparator exercised. The Windows adapter replaces only how that startup hook is launched: Node prints the 3,616-byte response the official hook produced in a clean environment, byte for byte. Before each batch, the offline CLI probe showed the registered release and the identical startup response. In the four-way batch, all 20 Superpowers sessions showed the registered release, and every new session showed the identical startup response. Upstream helpers that need Bash still face a PowerShell-only environment, so these are Windows results.

## Launch notes

- **ripgrep.** This session's PATH had no `rg.exe`. The runner copies ripgrep into each sandbox and creates the campaign folder before it does so, which means a launch without ripgrep would use up a campaign ID. Both campaigns ran with `C:\tmp\h6\rg-9d694d44` first on PATH. That folder holds the exact binary used by every earlier receipt: ripgrep 15.2.0, SHA-256 `9d694d44b868b28dbe7e06cb83879021a4411622d0337c757ff35f3b57dac2a5`. No study code changed.
- **Another session.** A different session ran the offline checks between 09:24 and 09:27 and launched nothing.
- **Release conditions.** The owner confirmed the Claude quota for Haiku and the compute before launch. The sign-in token had 403 minutes left at launch. The two campaigns ran from 09:44:37 to 11:58:59 GMT, which is 2 h 14 min.

## Unstarted cases

None. All 48 four-way and 36 historical cases started and finished. The optional pilots `study6-contained-queue-13` and `study6-contained-coding-13` were not released and did not run.

## Links

- [Contained manifest](contained-ready.json) · [Frozen protocol](../protocol.json) · [Overnight prompt](../overnight-prompt.md) · [Runner](../e2e/campaign.cjs)
- Commands, run in order from this worktree with `C:\tmp\h6\rg-9d694d44` first on PATH:
  - `node follow-up/study-006/e2e/headless.cjs campaign study6-contained-four-way-13`
  - `node follow-up/study-006/e2e/headless.cjs campaign study6-contained-historical-13`
- Launch log: `C:\tmp\h6\contained-launch-20261127\launch.txt`, with one console log per campaign beside it.
- Raw results: `C:\tmp\h6\study6-contained-four-way-13\results.json` and `C:\tmp\h6\study6-contained-historical-13\results.json`. Each case's receipts are in `<campaign>\<case>\receipts`, and each campaign's frozen schedule is in `frozen.json`.
- Pre-launch verification: `C:\tmp\h6\contained-verify-20261127-093539`.
- Report tables: built from the raw results by `analyse.cjs`, `tables.cjs` and `assemble.cjs`, saved with their outputs in `C:\tmp\h6\contained-launch-20261127`.
- Stop receipts: none. No `blocked.json` was written, and no case recorded a stop reason.
