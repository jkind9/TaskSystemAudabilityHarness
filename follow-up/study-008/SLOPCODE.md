# SlopCodeBench and queued coding

The six-hour window ends at 20:11:51 UTC. The protocol targets five problems, 15 independent setup–problem trajectories and 63 checkpoint attempts. Each checkpoint allows 12 minutes. The setups receive the same public prompt and their own preceding files and Git history.

The native workers use Python 3.11.18 on Windows with 18 hashed offline wheels. The official grader uses the pilot’s pinned Python 3.12 Docker environment on Linux. The prior two-problem pilot used Linux Codex workers. The three DAG checkpoint prompts match it exactly.

## Coverage

| Problem | Checkpoints per setup | Stock attempted / strict | Deployed attempted / strict | Superpowers attempted / strict |
| --- | ---: | ---: | ---: | ---: |
| etl_pipeline | 5 | 5 / 0 | 5 / 0 | 5 / 0 |
| dag_execution | 3 | 3 / 0 | 3 / 0 | 3 / 0 |
| database_migration | 5 | 5 / 1 | 5 / 1 | 5 / 1 |
| file_backup | 4 | 4 / 0 | 4 / 0 | 4 / 0 |
| layered_config_synthesizer | 4 | 4 / 0 | 4 / 0 | 4 / 0 |

The official block started at 2026-11-29T15:12:46.634Z. Model work ended at 2026-11-29T18:15:02.604Z with reason “eligible schedule finished”. 63 checkpoint attempts have returned a receipt.

## Original three-setup study ledger

| Phase | Returned model cases | Complete meters | Raw tokens observed | CLI USD observed |
| --- | ---: | ---: | ---: | ---: |
| Original local fixtures | 9 | 9 | 11,909,390 | 0.377 |
| SlopCodeBench | 63 | 63 | 112,920,385 | 10.116 |
| Three-job coding queues | 3 | 3 | 5,940,937 | 0.22 |
| Blind reviews and further local fixtures | 12 | 12 | 844,976 | 0.03 |
| **Total** | 87 | 87 | 131,615,688 | 10.744 |

Each returned model case appears once, including every metered role. The spending guard has allocated $10.744 for the original phases of the $15 allowance. Partial meters reserve the full case ceiling. The original guard also reserved $1.20 for a verified administrative deferral with zero model calls. The final continuation reconciles that reservation. CLI USD is the client’s estimate on the signed-in subscription. [Combined spending and tokens including the four-way trial](../study-009/RESULTS.md#shared-six-hour-usage)

A strict pass requires every collected official check. The isolated rate grades the current checkpoint. The core rate grades its core checks. Earlier checks recur on later changes. A test count therefore describes check executions, not independent examples.

## Measured checkpoints

| Measure | Stock | Deployed | Superpowers |
| --- | ---: | ---: | ---: |
| Official grades / attempts | 21 / 21 | 21 / 21 | 21 / 21 |
| Strict / isolated / core passes | 1 / 6 / 11 | 1 / 6 / 12 | 1 / 6 / 11 |
| Passed checks / collected checks | 1,286 / 1,588 | 1,285 / 1,588 | 1,329 / 1,588 |
| Previously passing checks now failing / adjacent graded pairs | 33 / 16 | 30 / 16 | 4 / 16 |
| Previously failing checks recovered | 3 | 3 | 4 |
| Snapshots with every named result reproduced / snapshots regraded | 21 / 21 | 21 / 21 | 21 / 21 |
| Regressions confirmed / apparent losses checked against the same grader | 29 / 33 | 26 / 30 | 0 / 4 |
| An official check failed despite a passing local test run / locally passing checkpoints | 5 / 5 | 14 / 14 | 15 / 16 |
| Complete / available token meters | 21 / 21 | 21 / 21 | 21 / 21 |
| Raw tokens including cache reads | 32,022,696 | 47,628,092 | 33,269,597 |
| Uncached input | 700 | 990 | 734 |
| Cache writes | 1,977,918 | 2,307,917 | 1,968,028 |
| Cache reads | 28,678,777 | 43,816,013 | 30,066,867 |
| Output | 1,365,301 | 1,503,172 | 1,233,968 |
| Observed model requests / checkpoints with a complete meter and response trace | 350 / 21 | 495 / 21 | 367 / 21 |
| Mean cache-read tokens per observed model response | 81,939 | 88,517 | 81,926 |
| CLI USD observed | 3.036 | 4.189 | 2.892 |
| Raw tokens per strict pass including unsuccessful attempts | 32,022,696 | 47,628,092 | 33,269,597 |
| Median seconds to first source or test edit / samples | 200.865 / 21 | 183.75 / 21 | 164.346 / 21 |
| Median observed request tokens before first edit | 142,815 | 319,465 | 174,455 |
| Same measure on later checkpoints | 163,094.5 | 401,676.5 | 187,524 |
| Byte-identical successful rereads / bytes returned again | 0 / 0 | 0 / 0 | 0 / 0 |
| Tool errors / explicit AskUserQuestion calls | 89 / 0 | 128 / 0 | 102 / 0 |
| Median production lines on strict passes | 492 | 322 | 398 |
| Median scb-check verbosity / erosion on strict passes | 0.392 / 0.603 | 0.229 / 0.181 | 0.244 / 0.388 |
| Strict passes with a quality score | 1 | 1 | 1 |
| Median verbosity / erosion with working core behavior | 0.309 / 0.452 | 0.179 / 0.197 | 0.363 / 0.468 |
| Median test pass share / samples for that quality measure | 0.922 / 21 | 0.925 / 20 | 0.88 / 19 |
| Closing words per sentence / messages | 10.774 / 21 | 9.159 / 21 | 10.154 / 21 |
| Closing prose flags / 1,000 words | 4.219 | 2.144 | 4.538 |

### Results for each change

Cells give passing checks out of those collected. A loss counts a previously passing check that failed after the change. A dash marks a missing official grade.

| Problem | Change | Stock | Deployed | Superpowers |
| --- | ---: | ---: | ---: | ---: |
| etl_pipeline | 1 | 38/41 | 40/41 | 38/41 |
| etl_pipeline | 2 | 70/73 | 72/73 | 70/73 |
| etl_pipeline | 3 | 114/117 | 116/117 | 114/117 |
| etl_pipeline | 4 | 131/134 | 133/134 | 131/134 |
| etl_pipeline | 5 | 161/164 | 163/164 | 161/164 |
| dag_execution | 1 | 31/33 | 32/33 | 32/33 |
| dag_execution | 2 | 38/41 | 38/41 | 39/41 |
| dag_execution | 3 | 47/51 | 47/51 | 41/51 |
| database_migration | 1 | 39/39 | 39/39 | 39/39 |
| database_migration | 2 | 59/62 | 59/62 | 54/62 |
| database_migration | 3 | 83/87 | 83/87 | 78/87 |
| database_migration | 4 | 105/117 | 108/117 | 103/117 |
| database_migration | 5 | 120/137 | 120/137 | 115/137 |
| file_backup | 1 | 21/32 | 21/32 | 28/32 |
| file_backup | 2 | 34/50 | 31/50 | 38/50 |
| file_backup | 3 | 18/68 (lost 29) | 18/68 (lost 26) | 51/68 |
| file_backup | 4 | 35/89 | 21/89 | 53/89 |
| layered_config_synthesizer | 1 | 15/25 | 15/25 | 15/25 |
| layered_config_synthesizer | 2 | 31/53 (lost 3) | 32/53 (lost 3) | 31/53 (lost 3) |
| layered_config_synthesizer | 3 | 45/77 | 45/77 (lost 1) | 45/77 (lost 1) |
| layered_config_synthesizer | 4 | 51/98 (lost 1) | 52/98 | 53/98 |

### What prevented a whole-checkpoint pass?

On each public change, the external grader runs current core requirements, other required behavior and error handling, plus the collected checks from previous changes. A whole pass requires every collected check to pass. A skip counts in the denominator. The first four rows partition the same 21 matched changes per setup. The next three explain where the missed checks came from.

| Outcome on matched changes | Stock | Deployed | Superpowers |
| --- | ---: | ---: | ---: |
| Every check passed | 1 | 1 | 1 |
| Exactly one check missed | 0 | 6 | 1 |
| Two or three checks missed | 8 | 2 | 6 |
| Four or more checks missed | 12 | 12 | 13 |
| Only current checks missed | 5 | 5 | 5 |
| Only earlier checks missed | 5 | 5 | 5 |
| Both current and earlier checks missed | 10 | 10 | 10 |
| Missed exclusively because checks were skipped | 0 | 0 | 0 |

### How much the choice of problem matters

| Compared with stock | Total raw-token change | Median problem change | Range after dropping one problem | Problems with more / equal / fewer strict passes |
| --- | ---: | ---: | ---: | ---: |
| Deployed | 48.732% | 57.829% | 41.261% to 66.008% | 0 / 5 / 0 |
| Superpowers | 3.894% | -8.259% | -2.558% to 11.406% | 0 / 5 / 0 |

### Simplicity at the same observed correctness

A pair must implement some core behavior and have the same passing, failing and skipped checks on the same checkpoint. Differences are the second setup minus the first. Source and test lines are measured separately in the JSON.

| Setups, first → second | Matched checkpoints | Median production line difference | Median verbosity difference | Median erosion difference |
| --- | ---: | ---: | ---: | ---: |
| Stock → Deployed | 6 | -198.5 | -0.168 | -0.296 |
| Stock → Superpowers | 8 | 33.5 | 0.024 | 0.213 |
| Deployed → Superpowers | 2 | 136.5 | 0.151 | 0.267 |

Matched workload and complete-meter coverage is 21 of 21 three-setup checkpoint blocks. Across these blocks raw tokens were Stock 32,022,696, Deployed 47,628,092, Superpowers 33,269,597. The file poll ran every 200 ms. The pre-edit estimate uses deduplicated assistant response usage observed by the first edit. Cache reads contribute to raw consumption. Identical rereads count only the same path, range and returned bytes.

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
| Stock | Skipped (budget reserved for a complete block) | Skipped (budget reserved for a complete block) |
| Deployed | Skipped (budget reserved for a complete block) | Skipped (budget reserved for a complete block) |
| Superpowers | Skipped (budget reserved for a complete block) | Skipped (budget reserved for a complete block) |

[Measurements, exit codes, failed checks, quality components and hashes](scb-results.json) · [Local coding and numerical queue results](REPORT.md) · [Pinned public problems](https://github.com/gabeorlanski/scb-problems/tree/9cd9ca3a51c3d3e2a99d2488a25baf73a2204451)
