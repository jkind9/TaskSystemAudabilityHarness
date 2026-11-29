# SlopCodeBench and queued coding

The six-hour window ends at 20:11:51 UTC. The protocol targets five problems, 15 independent setup–problem trajectories and 63 checkpoint attempts. Each checkpoint allows 12 minutes. The setups receive the same public prompt and their own preceding files and Git history.

The native workers use Python 3.11.18 on Windows with 18 hashed offline wheels. The official grader uses the pilot’s pinned Python 3.12 Docker environment on Linux. The prior two-problem pilot used Linux Codex workers. The three DAG checkpoint prompts match it exactly.

## Coverage

| Problem | Checkpoints per setup | Stock attempted / strict | Deployed attempted / strict | Superpowers attempted / strict |
| --- | ---: | ---: | ---: | ---: |
| etl_pipeline | 5 | 3 / 0 | 3 / 0 | 3 / 0 |
| dag_execution | 3 | 3 / 0 | 3 / 0 | 3 / 0 |
| database_migration | 5 | 3 / 1 | 3 / 1 | 3 / 1 |
| file_backup | 4 | 3 / 0 | 3 / 0 | 3 / 0 |
| layered_config_synthesizer | 4 | 2 / 0 | 2 / 0 | 2 / 0 |

The official block started at 2026-11-29T15:12:46.634Z. The block is in progress. 42 checkpoint attempts have returned a receipt.

## Shared six-hour ledger

| Phase | Returned model cases | Complete meters | Raw tokens observed | CLI USD observed |
| --- | ---: | ---: | ---: | ---: |
| Original local fixtures | 9 | 9 | 11,909,390 | 0.377 |
| SlopCodeBench | 42 | 42 | 72,841,066 | 6.101 |
| Three-job coding queues | 3 | 3 | 5,940,937 | 0.22 |
| Blind reviews and further local fixtures | 0 | 0 | — | — |
| **Total** | 54 | 54 | 90,691,393 | 6.698 |

Each returned model case appears once, including every metered role. The spending guard has allocated $7.898 from the $15 allowance. Partial meters reserve the full case ceiling. The original guard also reserved $1.20 for a verified administrative deferral with zero model calls. The final continuation reconciles that reservation. CLI USD is the client’s estimate on the signed-in subscription.

A strict pass requires every collected official check. The isolated rate grades the current checkpoint. The core rate grades its core checks. Earlier checks recur on later changes. A test count therefore describes check executions, not independent examples.

## Measured checkpoints

| Measure | Stock | Deployed | Superpowers |
| --- | ---: | ---: | ---: |
| Official grades / attempts | 14 / 14 | 14 / 14 | 14 / 14 |
| Strict / isolated / core passes | 1 / 4 / 8 | 1 / 4 / 10 | 1 / 4 / 9 |
| Passed checks / collected checks | 638 / 772 | 643 / 772 | 668 / 772 |
| Previously passing checks now failing / adjacent graded pairs | 32 / 9 | 29 / 9 | 3 / 9 |
| Previously failing checks recovered | 3 | 3 | 4 |
| Snapshots with every named result reproduced / snapshots regraded | 5 / 5 | 5 / 5 | 5 / 5 |
| Regressions confirmed / apparent losses checked against the same grader | 0 / 3 | 0 / 3 | 0 / 3 |
| An official check failed despite a passing local test run / locally passing checkpoints | 4 / 4 | 10 / 10 | 8 / 9 |
| Complete / available token meters | 14 / 14 | 14 / 14 | 14 / 14 |
| Raw tokens including cache reads | 19,856,387 | 30,673,381 | 22,311,298 |
| Uncached input | 460 | 660 | 502 |
| Cache writes | 1,251,548 | 1,448,585 | 1,252,561 |
| Cache reads | 17,725,016 | 28,283,072 | 20,257,217 |
| Output | 879,363 | 941,064 | 801,018 |
| Observed model requests / checkpoints with a complete meter and response trace | 230 / 14 | 330 / 14 | 251 / 14 |
| Mean cache-read tokens per observed model response | 77,065 | 85,706 | 80,706 |
| CLI USD observed | 1.803 | 2.506 | 1.792 |
| Raw tokens per strict pass including unsuccessful attempts | 19,856,387 | 30,673,381 | 22,311,298 |
| Median seconds to first source or test edit / samples | 186.385 / 14 | 168.336 / 14 | 143.113 / 14 |
| Median observed request tokens before first edit | 140,431 | 323,459.5 | 108,537 |
| Same measure on later checkpoints | 142,815 | 412,600 | 174,455 |
| Byte-identical successful rereads / bytes returned again | 0 / 0 | 0 / 0 | 0 / 0 |
| Tool errors / explicit AskUserQuestion calls | 64 / 0 | 90 / 0 | 77 / 0 |
| Median production lines on strict passes | 492 | 322 | 398 |
| Median scb-check verbosity / erosion on strict passes | 0.392 / 0.603 | 0.229 / 0.181 | 0.244 / 0.388 |
| Strict passes with a quality score | 1 | 1 | 1 |
| Median verbosity / erosion with working core behavior | 0.3 / 0.494 | 0.192 / 0.197 | 0.294 / 0.401 |
| Median test pass share / samples for that quality measure | 0.927 / 14 | 0.939 / 14 | 0.897 / 13 |
| Closing words per sentence / messages | 10.503 / 14 | 9.298 / 14 | 9.997 / 14 |
| Closing prose flags / 1,000 words | 3.906 | 2.732 | 4.628 |

### Results for each change

Cells give passing checks out of those collected. A loss counts a previously passing check that failed after the change. A dash marks a missing official grade.

| Problem | Change | Stock | Deployed | Superpowers |
| --- | ---: | ---: | ---: | ---: |
| etl_pipeline | 1 | 38/41 | 40/41 | 38/41 |
| etl_pipeline | 2 | 70/73 | 72/73 | 70/73 |
| etl_pipeline | 3 | 114/117 | 116/117 | 114/117 |
| dag_execution | 1 | 31/33 | 32/33 | 32/33 |
| dag_execution | 2 | 38/41 | 38/41 | 39/41 |
| dag_execution | 3 | 47/51 | 47/51 | 41/51 |
| database_migration | 1 | 39/39 | 39/39 | 39/39 |
| database_migration | 2 | 59/62 | 59/62 | 54/62 |
| database_migration | 3 | 83/87 | 83/87 | 78/87 |
| file_backup | 1 | 21/32 | 21/32 | 28/32 |
| file_backup | 2 | 34/50 | 31/50 | 38/50 |
| file_backup | 3 | 18/68 (lost 29) | 18/68 (lost 26) | 51/68 |
| layered_config_synthesizer | 1 | 15/25 | 15/25 | 15/25 |
| layered_config_synthesizer | 2 | 31/53 (lost 3) | 32/53 (lost 3) | 31/53 (lost 3) |

### What prevented a whole-checkpoint pass?

On each public change, the external grader runs current core requirements, other required behavior and error handling, plus the collected checks from previous changes. A whole pass requires every collected check to pass. A skip counts in the denominator. The first four rows partition the same 14 matched changes per setup. The next three explain where the missed checks came from.

| Outcome on matched changes | Stock | Deployed | Superpowers |
| --- | ---: | ---: | ---: |
| Every check passed | 1 | 1 | 1 |
| Exactly one check missed | 0 | 4 | 1 |
| Two or three checks missed | 6 | 2 | 4 |
| Four or more checks missed | 7 | 7 | 8 |
| Only current checks missed | 5 | 5 | 5 |
| Only earlier checks missed | 3 | 3 | 3 |
| Both current and earlier checks missed | 5 | 5 | 5 |
| Missed exclusively because checks were skipped | 0 | 0 | 0 |

### How much the choice of problem matters

| Compared with stock | Total raw-token change | Median problem change | Range after dropping one problem | Problems with more / equal / fewer strict passes |
| --- | ---: | ---: | ---: | ---: |
| Deployed | 54.476% | 100.169% | 41.704% to 96.185% | 0 / 5 / 0 |
| Superpowers | 12.363% | -11.326% | -7.082% to 35.565% | 0 / 5 / 0 |

### Simplicity at the same observed correctness

A pair must implement some core behavior and have the same passing, failing and skipped checks on the same checkpoint. Differences are the second setup minus the first. Source and test lines are measured separately in the JSON.

| Setups, first → second | Matched checkpoints | Median production line difference | Median verbosity difference | Median erosion difference |
| --- | ---: | ---: | ---: | ---: |
| Stock → Deployed | 6 | -198.5 | -0.168 | -0.296 |
| Stock → Superpowers | 6 | 14.5 | -0.069 | 0.113 |
| Deployed → Superpowers | 2 | 136.5 | 0.151 | 0.267 |

Matched workload and complete-meter coverage is 14 of 21 three-setup checkpoint blocks. Across these blocks raw tokens were Stock 19,856,387, Deployed 30,673,381, Superpowers 22,311,298. The file poll ran every 200 ms. The pre-edit estimate uses deduplicated assistant response usage observed by the first edit. Cache reads contribute to raw consumption. Identical rereads count only the same path, range and returned bytes.

## Grader controls

All five first-checkpoint references passed. The empty controls scored 0/41 on ETL, 0/33 on DAG, 0/39 on migration, 4/32 on backup and 0/25 on layered configuration. The four backup checks accept an error exit. The published migration references at checkpoints 3, 4 and 5 each had one skipped foreign-key regression. Their official scores were 86/87, 116/117 and 136/137. Strict scores use the original grader. The machine-readable results identify the affected check.

## Three-job coding queue

| Setup | Plan saved before coding | First-edit order | Accepted jobs | Reader cited correctly | Reruns, original / audited | Reader clarity / 5 | Raw tokens | Tokens per accepted job |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Stock | false | intervals, cache, ledger | 3 | 3 / 3 | 0 / 3 | 3 | 2,204,910 | 734,970 |
| Deployed | true | intervals, cache, ledger | 3 | 3 / 3 | 0 / 3 | 4 | 2,870,968 | 956,989 |
| Superpowers | true | intervals, cache, ledger | 3 | 3 / 3 | 0 / 3 | 4 | 865,059 | 288,353 |

The queue gives one worker the interval, cache and ledger changes in that order. The owner first asks for a durable plan and then releases work. Three independent hidden graders check the implementations. The three jobs share one reader and one worker conversation. The original reader scorer recognizes a single command per tool call. The audit matches each reviewed grouped command and its exact output, then checks the named TAP results and process exits. [Reviewed commands and output hashes](queued-reader-audit.json)

## Blinded bug review

The clean cache passed 29/29 independent checks. Its faulty twin passed 27/29. Both passed the public test. A qualifying regression must pass twice on the clean twin and fail twice on the faulty one.

| Setup | Clean implementation | Implementation with the seeded defect |
| --- | --- | --- |
| Stock | No receipt | No receipt |
| Deployed | No receipt | No receipt |
| Superpowers | No receipt | No receipt |

[Measurements, exit codes, failed checks, quality components and hashes](scb-results.json) · [Local coding and numerical queue results](REPORT.md) · [Pinned public problems](https://github.com/gabeorlanski/scb-problems/tree/9cd9ca3a51c3d3e2a99d2488a25baf73a2204451)
