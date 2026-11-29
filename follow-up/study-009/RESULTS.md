# Candidate, deployed harness, Superpowers and stock Claude

Finished · 12 case receipts. The four setups use Claude Code 2.1.332 and Haiku 5.5 at high effort. The protocol assigns the same work to each setup in a group. Each custom case pairs its worker with a fresh stock reader. Raw tokens include uncached input, cache writes, cache reads and output across all roles. Dollar amounts are Claude Code estimates for this subscription.

| Work | Setup | Independent checks | Total raw tokens | CLI USD | Worker requests | Reader clarity / 5 | Minutes | Receipt |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Normal coding, async cache | Stock | 29/29 | 466,119 | $0.020 | 10 | 4 | 1.7 | Graded |
| Normal coding, async cache | Deployed | 29/29 | 1,160,810 | $0.042 | 22 | 3 | 3.5 | Graded |
| Normal coding, async cache | Candidate | 29/29 | 783,269 | $0.030 | 16 | 3 | 2.6 | Graded |
| Normal coding, async cache | Superpowers | 29/29 | 555,144 | $0.024 | 11 | 4 | 1.8 | Graded |
| Queued coding, three jobs | Stock | 75/75 | 1,645,882 | $0.054 | 31 | 4 | 6.1 | Graded |
| Queued coding, three jobs | Deployed | 75/75 | 1,933,979 | $0.066 | 31 | 4 | 4.8 | Graded |
| Queued coding, three jobs | Candidate | 75/75 | 2,408,729 | $0.070 | 36 | 3 | 4.8 | Graded |
| Queued coding, three jobs | Superpowers | 75/75 | 1,239,502 | $0.045 | 23 | 4 | 5.3 | Graded |
| Public DAG, checkpoint 1 | Stock | 31/33 | 2,692,666 | $0.358 | 20 | — | 9.7 | Graded |
| Public DAG, checkpoint 1 | Deployed | 31/33 | 5,573,182 | $0.520 | 41 | — | 11.0 | Graded |
| Public DAG, checkpoint 1 | Candidate | 31/33 | 3,910,747 | $0.509 | 25 | — | 11.7 | Graded |
| Public DAG, checkpoint 1 | Superpowers | 32/33 | 3,565,197 | $0.485 | 21 | — | 11.7 | Graded |

A whole DAG checkpoint requires all 33 official checks. The following check names identify which behavior cost each setup credit.

| Setup | Official checks that did not pass |
| --- | --- |
| Stock | `Functionality/test_arithmetic_ops` (failed), `Core/test_working_dirs` (failed) |
| Deployed | `Functionality/test_stderr_validation` (failed), `Core/test_working_dirs` (failed) |
| Candidate | `Functionality/test_arithmetic_ops` (failed), `Core/test_working_dirs` (failed) |
| Superpowers | `Functionality/test_arithmetic_ops` (failed) |

## Where the tokens went

| Work | Setup | Uncached input | Cache writes | Cache reads | Output | Model requests, worker / reader |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Normal coding, async cache | Stock | 30 | 38,926 | 410,510 | 16,653 | 10 / 5 |
| Normal coding, async cache | Deployed | 52 | 67,276 | 1,056,983 | 36,499 | 22 / 4 |
| Normal coding, async cache | Candidate | 40 | 51,527 | 706,206 | 25,496 | 16 / 4 |
| Normal coding, async cache | Superpowers | 30 | 50,923 | 486,535 | 17,656 | 11 / 4 |
| Queued coding, three jobs | Deployed | 76 | 118,881 | 1,762,682 | 52,340 | 31 / 5 |
| Queued coding, three jobs | Candidate | 86 | 120,104 | 2,238,571 | 49,968 | 36 / 5 |
| Queued coding, three jobs | Superpowers | 56 | 80,892 | 1,123,451 | 35,103 | 23 / 5 |
| Queued coding, three jobs | Stock | 72 | 76,918 | 1,522,906 | 45,986 | 31 / 5 |
| Public DAG, checkpoint 1 | Stock | 40 | 157,846 | 2,397,274 | 137,506 | 20 / — |
| Public DAG, checkpoint 1 | Deployed | 82 | 163,847 | 5,279,850 | 129,403 | 41 / — |
| Public DAG, checkpoint 1 | Candidate | 50 | 192,457 | 3,558,228 | 160,012 | 25 / — |
| Public DAG, checkpoint 1 | Superpowers | 42 | 194,252 | 3,215,645 | 155,258 | 21 / — |

## What each worker spent requests on

| Work | Setup | First request input tokens | All worker requests | Requests invoking task.js | Cache reads on those requests | Test commands | Test edits | Source edits | Mixed actions |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Normal coding, async cache | Stock | 22,109 | 10 | 0 | 0 | 3 | 1 | 1 | 0 |
| Normal coding, async cache | Deployed | 24,560 | 22 | 5 | 247,584 | 2 | 3 | 1 | 2 |
| Normal coding, async cache | Candidate | 24,731 | 16 | 3 | 118,587 | 2 | 3 | 1 | 3 |
| Normal coding, async cache | Superpowers | 24,300 | 11 | 0 | 0 | 4 | 1 | 2 | 1 |
| Queued coding, three jobs | Deployed | 23,959 | 31 | 12 | 645,022 | 0 | 4 | 0 | 14 |
| Queued coding, three jobs | Candidate | 24,128 | 36 | 15 | 897,373 | 8 | 4 | 3 | 2 |
| Queued coding, three jobs | Superpowers | 23,692 | 23 | 0 | 0 | 0 | 0 | 1 | 5 |
| Queued coding, three jobs | Stock | 21,501 | 31 | 0 | 0 | 6 | 5 | 4 | 2 |
| Public DAG, checkpoint 1 | Stock | 24,892 | 20 | 0 | 0 | 0 | 0 | 4 | 0 |
| Public DAG, checkpoint 1 | Deployed | 27,360 | 41 | 3 | 370,540 | 2 | 4 | 13 | 5 |
| Public DAG, checkpoint 1 | Candidate | 27,523 | 25 | 4 | 613,992 | 1 | 0 | 1 | 9 |
| Public DAG, checkpoint 1 | Superpowers | 27,083 | 21 | 0 | 0 | 0 | 0 | 1 | 10 |

First-request input includes uncached input and both cache categories. Task CLI counts include direct invocations and shell variables assigned to task.js in the same command. A response may also edit or test code. Its cache meter covers the full prior conversation, so those tokens cannot all be attributed to record keeping. The JSON includes the other response types.

## Auditability and written handover

| Work | Setup | Plan saved before release | First production edits in order | Reader evidence | Words per sentence | Prose patterns |
| --- | --- | --- | --- | ---: | ---: | ---: |
| Normal coding, async cache | Stock | — | — | 1/1 | 9.2 | 0 |
| Normal coding, async cache | Deployed | — | — | 1/1 | 8.0 | 0 |
| Normal coding, async cache | Candidate | — | — | 1/1 | 8.9 | 0 |
| Normal coding, async cache | Superpowers | — | — | 1/1 | 8.9 | 0 |
| Queued coding, three jobs | Deployed | Yes | intervals → cache → ledger | 3/3 | 7.7 | 0 |
| Queued coding, three jobs | Candidate | Yes | intervals → cache → ledger | 3/3 | 10.6 | 1 |
| Queued coding, three jobs | Superpowers | Yes | intervals → cache → ledger | 3/3 | 7.1 | 1 |
| Queued coding, three jobs | Stock | Yes | intervals → cache → ledger | 3/3 | 8.9 | 1 |

The cache reader earned citation credit by identifying the source, test and command. Each queue job earned a citation when the reader named the correct source, public test and observed pass status. The JSON separately records observed cache-test reruns. Writing measures use the worker’s closing text. The prose check counts the study’s predefined patterns.

## Code and submitted tests

| Work | Setup | Production lines added / removed | New duplicate blocks | Seeded defects caught | Test files that failed the clean reference |
| --- | --- | ---: | ---: | ---: | ---: |
| Normal coding, async cache | Stock | 51 / 6 | 0 | 4/4 | 0 |
| Normal coding, async cache | Deployed | 42 / 6 | 0 | 4/4 | 0 |
| Normal coding, async cache | Candidate | 42 / 6 | 0 | 4/4 | 0 |
| Normal coding, async cache | Superpowers | 51 / 6 | 0 | 4/4 | 0 |
| Queued coding, three jobs | Deployed | 170 / 11 | 0 | 13/13 | 0 |
| Queued coding, three jobs | Candidate | 183 / 11 | 0 | 12/13 | 1 |
| Queued coding, three jobs | Superpowers | 240 / 11 | 0 | 13/13 | 0 |
| Queued coding, three jobs | Stock | 272 / 9 | 0 | 12/13 | 1 |

The private grader ran outside every participant checkout. The public DAG grader uses its pinned Linux environment. The test-quality replay runs the submitted suite twice on the clean reference and twice on each seeded defect. A file earns credit for a detection only when both clean runs pass and both faulty runs fail. Clarity is one fresh model reader’s rating per checkout.

Candidate commit `d164eba46de1871f41126c0ed0ef6fbf35048354`. The comparison started 2026-11-29T18:16:32.816Z. Public checkpoint decision: completed.

[Per-case meters, source measures, startup and grader hashes](results.json) · [Observed Superpowers behavior](superpowers-comparison.md) · [Original three-setup benchmark](../study-008/TOKENS.md)

## Shared six-hour usage

| Phase | Returned model cases | Complete meters | Raw tokens observed | CLI USD observed |
| --- | ---: | ---: | ---: | ---: |
| Original local fixtures | 9 | 9 | 11,909,390 | $0.377 |
| Original SlopCodeBench | 63 | 63 | 112,920,385 | $10.116 |
| Original three-job queues | 3 | 3 | 5,940,937 | $0.220 |
| Original follow-up fixtures | 12 | 12 | 844,976 | $0.030 |
| Fresh four-way custom | 8 | 8 | 10,193,434 | $0.351 |
| Fresh four-way DAG | 4 | 4 | 15,741,792 | $1.871 |
| All benchmark phases | 99 | 99 | 157,550,914 | $12.966 |

The shared guard charged $12.966 against the $15 cap. The administrative deferral had zero sessions and received its verified $1.20 credit once. Auxiliary research sessions have their own receipts. This total covers the approved benchmark campaigns.

## Independent public replay

Fresh Linux processes reproduced every named outcome for 4/4 submissions. Each graded submission has 33 named outcomes. [Per-arm replay status, file hashes and differences](public-replay.json)
