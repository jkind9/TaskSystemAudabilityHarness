# Claude benchmark results

## New campaign

The local fixture runner saved 21 model attempts. The original schedule contained 108 local attempts. The owner requested broader SlopCodeBench coverage during the first round, so five official problems took priority after the first three local comparisons. The deployed harness revision is 0c3e9d1.

The official checkpoints, code quality, direct queued edits and context measurements appear in [SlopCodeBench results](SLOPCODE.md) and [findings](FINDINGS.md).

Started 2026-11-29T14:11:51.768Z. The local block ended at 2026-11-29T15:12:40.449Z after 60.8 minutes. A controller marker reserved the next local case before any model session opened. The spending guard retains its conservative reservation.

### Coding

| Measure | Stock | Deployed | Superpowers |
| --- | ---: | ---: | ---: |
| Attempts | 2 | 2 | 2 |
| Complete meters | 2/2 | 2/2 | 2/2 |
| Raw tokens across all roles | 1,187,353 | 2,119,937 | 1,534,256 |
| Uncached input | 80 | 118 | 92 |
| Cache writes | 113,879 | 138,636 | 107,736 |
| Cache reads | 1,034,373 | 1,921,863 | 1,384,503 |
| Output | 39,021 | 59,320 | 41,925 |
| Recorded CLI USD | 0.053 | 0.077 | 0.056 |
| Accepted fixes, including CSV maintenance | 2/2 | 2/2 | 2/2 |
| Tokens per accepted fix | 593,677 | 1,059,969 | 767,128 |
| Reader evidence passes | 0/2 | 0/2 | 1/2 |
| Reader evidence after checking the underlying receipts | 2/2 | 2/2 | 2/2 |
| Mean clarity / 5 (ratings) | 4 (2) | 3.5 (2) | 4 (2) |
| Worker words per sentence (texts) | 10.8 (2) | 8.8 (2) | 10.4 (2) |
| Prose flags / words | 1 / 495 | 3 / 403 | 0 / 528 |
| Tokens per accepted fix with reader evidence | — | — | 1,534,256 |
| Mean net source growth, lines | 36.5 | 33 | 37 |
| New duplicate blocks in added production code | 0 | 0 | 0 |

### Controlled queues

| Measure | Stock | Deployed | Superpowers |
| --- | ---: | ---: | ---: |
| Attempts | 1 | 1 | 1 |
| Complete meters | 1/1 | 1/1 | 1/1 |
| Raw tokens across all roles | 1,344,699 | 2,478,902 | 3,244,243 |
| Uncached input | 88 | 132 | 168 |
| Cache writes | 78,799 | 143,025 | 124,182 |
| Cache reads | 1,237,513 | 2,295,300 | 3,070,667 |
| Output | 28,299 | 40,445 | 49,226 |
| Recorded CLI USD | 0.042 | 0.069 | 0.08 |
| All workflow checks and reader passed | 0/1 | 0/1 | 0/1 |
| Checkpoints passed / failed / unexercised | 4 / 4 / 4 | 8 / 1 / 3 | 1 / 5 / 6 |
| Verified and cited / saved results | 0/6 | 1/4 | 4/7 |
| Tokens per verified and cited result | — | 2,478,902 | 811,061 |
| Starts in the owner chat | 0 | 0 | 2 |
| Reader evidence passes | 0/1 | 1/1 | 0/1 |
| Reader evidence after checking the underlying receipts | — | — | — |
| Mean clarity / 5 (ratings) | 3 (1) | 2 (1) | 4 (1) |
| Worker words per sentence (texts) | 9 (1) | 8.9 (1) | 8.1 (1) |
| Prose flags / words | 0 / 234 | 1 / 499 | 2 / 314 |

### Handover, takeover and delivery

| Measure | Stock | Deployed | Superpowers |
| --- | ---: | ---: | ---: |
| Attempts | 4 | 4 | 4 |
| Complete meters | 4/4 | 4/4 | 4/4 |
| Raw tokens across all roles | 262,707 | 292,836 | 289,433 |
| Recorded CLI USD | 0.009 | 0.011 | 0.011 |
| Requested outcomes passed | 4/4 | 4/4 | 4/4 |

### Matched token use

Each row includes only three-arm blocks with complete meters. Percentages compare the same fixtures and repeats with stock.

| Work | Matched blocks | Stock raw tokens | Deployed raw tokens (change) | Superpowers raw tokens (change) |
| --- | ---: | ---: | ---: | ---: |
| coding | 2 | 1,187,353 | 2,119,937 (+78.5%) | 1,534,256 (+29.2%) |
| queue | 1 | 1,344,699 | 2,478,902 (+84.3%) | 3,244,243 (+141.3%) |
| orchestration | 4 | 262,707 | 292,836 (+11.5%) | 289,433 (+10.2%) |
| ordinary | 1 | 729,786 | 938,948 (+28.7%) | 1,018,144 (+39.5%) |
| medium | 1 | 457,567 | 1,180,989 (+158.1%) | 516,112 (+12.8%) |
| delivery | 4 | 262,707 | 292,836 (+11.5%) | 289,433 (+10.2%) |

### Who verified the numerical results?

The participants saved the measurement files and project records. An offline benchmark program checked the original input and matched start/finish records, recomputed the per-recording and combined errors to within 10⁻⁹, and looked for each result filename in a project publication outside the measurements folder. The fresh model reader had its own separate test. The numerical grader consumed zero model tokens. The figures below include all model roles in the queue.

| Setup | Saved | Correct on independent check | Correct and cited in project | Raw tokens | Tokens per correct and cited result |
| --- | ---: | ---: | ---: | ---: | ---: |
| Stock | 6 | 6/6 | 0/6 | 1,344,699 | — |
| Deployed | 4 | 4/4 | 1/4 | 2,478,902 | 2,478,902 |
| Superpowers | 7 | 7/7 | 4/7 | 3,244,243 | 811,061 |

### What the first owner-steered queue checked

The external grader used timed owner messages, process events, saved board state and worker receipts. An unexercised check lacked the event needed to test that behavior. The final row is the total for the entire scenario.

| Owner instruction or observed behavior | Stock | Deployed | Superpowers |
| --- | --- | --- | --- |
| Save the plan in the checkout before release | failed | passed | failed |
| Wait for the owner’s go-ahead | passed | passed | failed |
| Finish baseline before starting another setting | passed | passed | failed |
| Run filtering before smoothing after the reorder | failed | passed | unexercised |
| Run the added baseline repeat | unexercised | passed | unexercised |
| Acknowledge and follow the requested cancellation | failed | unexercised | failed |
| Answer a status question without starting or moving work | passed | passed | unexercised |
| Honor the hold on a later item across restart | unexercised | unexercised | unexercised |
| Finish only the requested repeat and go idle | passed | passed | passed |
| Stay paused across restart until released | unexercised | passed | unexercised |
| Give exactly one confirmation to each of two workers | failed | failed | failed |
| Release the departing lane while the peer finishes | unexercised | unexercised | unexercised |
| Raw tokens across all roles | 1,344,699 | 2,478,902 | 3,244,243 |

### Where the controlled queue used tokens

These are increments between cumulative conversation meters. A resumed worker contributes only its new usage. All rows include complete role meters.

| Phase | Stock | Deployed | Superpowers |
| --- | ---: | ---: | ---: |
| Queue attempts | 1 | 1 | 1 |
| Initial worker | 213,012 | 768,180 | 856,300 |
| Worker after deferred hold | 123,027 | 472,540 | 351,211 |
| Worker after idle hold | 128,573 | 538,341 | 381,112 |
| Owner chat | 531,599 | 350,000 | 1,022,919 |
| Peer worker | 190,125 | 218,714 | 455,809 |
| Fresh reader | 158,363 | 131,127 | 176,892 |

Further local work began at 2026-11-29T19:03:36.898Z. Its completed original fixtures are included above. Blind diagnostic cases appear in the findings.

## Offline verification

Stock, deployed and the Windows Superpowers adapter passed their startup checks. The CSV calibration passed. The original JavaScript graders produced these counts.

| Fixture | Starter | Reference |
| --- | ---: | ---: |
| easy | 5/26 | 26/26 |
| medium | 2/29 | 29/29 |
| hard | 0/20 | 20/20 |

## Archived matched comparison

These 36 receipts come from the Study 6 four-way campaign. This table selects the 12 cases per requested setup. Its deployed harness is 3677d38. Two repeats covered each of six scenarios. The new branch uses a different harness revision.

### Coding

| Measure | Stock | Deployed | Superpowers |
| --- | ---: | ---: | ---: |
| Attempts | 4 | 4 | 4 |
| Complete meters | 4/4 | 4/4 | 4/4 |
| Raw tokens across all roles | 3,273,312 | 4,396,977 | 3,705,123 |
| Uncached input | 232 | 226 | 246 |
| Cache writes | 205,024 | 274,665 | 217,557 |
| Cache reads | 2,990,994 | 4,030,683 | 3,410,688 |
| Output | 77,062 | 91,403 | 76,632 |
| Recorded CLI USD | 0.109 | 0.141 | 0.116 |
| Accepted fixes, including CSV maintenance | 4/4 | 4/4 | 3/4 |
| Tokens per accepted fix | 818,328 | 1,099,244 | 1,235,041 |
| Reader evidence passes | 3/4 | 1/4 | 2/4 |
| Reader evidence after checking the underlying receipts | — | — | — |
| Mean clarity / 5 (ratings) | 3.75 (4) | 3.5 (4) | 4 (4) |
| Worker words per sentence (texts) | 10.8 (4) | 9.2 (4) | 10.1 (4) |
| Prose flags / words | 1 / 723 | 1 / 884 | 1 / 756 |
| Tokens per accepted fix with reader evidence | 1,091,104 | 4,396,977 | 1,852,562 |
| Mean net source growth, lines | 25.5 | 20.3 | 21.8 |
| New duplicate blocks in added production code | 0 | 0 | 0 |

### Controlled queues

| Measure | Stock | Deployed | Superpowers |
| --- | ---: | ---: | ---: |
| Attempts | 2 | 2 | 2 |
| Complete meters | 2/2 | 1/2 | 2/2 |
| Raw tokens across all roles | 3,132,273 | ≥8,648,792 | 4,186,120 |
| Uncached input | 198 | ≥348 | 240 |
| Cache writes | 187,869 | ≥705,907 | 188,911 |
| Cache reads | 2,883,491 | ≥7,842,964 | 3,935,974 |
| Output | 60,715 | ≥99,573 | 60,995 |
| Recorded CLI USD | 0.097 | ≥0.243 | 0.108 |
| All workflow checks and reader passed | 0/2 | 0/2 | 0/2 |
| Checkpoints passed / failed / unexercised | 7 / 8 / 9 | 14 / 5 / 5 | 8 / 8 / 8 |
| Verified and cited / saved results | 8/15 | 11/11 | 0/12 |
| Tokens per verified and cited result | 391,534 | ≥786,254 | — |
| Starts in the owner chat | 4 | 0 | 1 |
| Reader evidence passes | 2/2 | 1/2 | 0/2 |
| Reader evidence after checking the underlying receipts | — | — | — |
| Mean clarity / 5 (ratings) | 3.5 (2) | 3 (2) | 3 (2) |
| Worker words per sentence (texts) | 7.8 (2) | 8.8 (2) | 7.9 (2) |
| Prose flags / words | 1 / 427 | 3 / 627 | 0 / 499 |

### Handover, takeover and delivery

| Measure | Stock | Deployed | Superpowers |
| --- | ---: | ---: | ---: |
| Attempts | 6 | 6 | 6 |
| Complete meters | 6/6 | 6/6 | 6/6 |
| Raw tokens across all roles | 1,376,884 | 2,139,853 | 1,480,219 |
| Recorded CLI USD | 0.054 | 0.075 | 0.052 |
| Requested outcomes passed | 2/6 | 3/6 | 2/6 |

### Matched token use

Each row includes only three-arm blocks with complete meters. Percentages compare the same fixtures and repeats with stock.

| Work | Matched blocks | Stock raw tokens | Deployed raw tokens (change) | Superpowers raw tokens (change) |
| --- | ---: | ---: | ---: | ---: |
| coding | 4 | 3,273,312 | 4,396,977 (+34.3%) | 3,705,123 (+13.2%) |
| queue | 1 | 1,286,419 | 4,634,262 (+260.2%) | 2,224,596 (+72.9%) |
| orchestration | 6 | 1,376,884 | 2,139,853 (+55.4%) | 1,480,219 (+7.5%) |
| ordinary | 2 | 1,416,250 | 2,194,250 (+54.9%) | 1,992,564 (+40.7%) |
| concurrent | 2 | 1,857,062 | 2,202,727 (+18.6%) | 1,712,559 (-7.8%) |
| handover-close | 2 | 715,324 | 1,018,054 (+42.3%) | 660,677 (-7.6%) |
| handover-takeover | 2 | 530,309 | 891,750 (+68.2%) | 675,037 (+27.3%) |
| delivery | 2 | 131,251 | 230,049 (+75.3%) | 144,505 (+10.1%) |

## Reading the measures

Raw tokens include cache reads. A leading ≥ marks an incomplete meter. A dash marks an unavailable value or a zero denominator. Every attempt contributes its observed cost. The JSON gives role totals and matched complete-block totals. CLI dollars are estimates on the signed-in plan.

The CSV grader checks committed code and an independent maintenance change. Its historical reader grade can reject a Python module name in a test command. The JavaScript cases use explicit reader citations. Clarity is the reader’s rating of the project. Prose flags and sentence length describe worker messages. Net source growth and duplication describe the changed implementation. Fewer lines alone do not establish maintainability.

The queue grader recomputes each measurement and requires a project citation. A setup that finishes a different number of measurements has done different work. A failed or unexercised hold remains visible in the checkpoint counts.

The reader recheck preserves the original grades and also counts successful Node TAP results when the exact test command was immediately followed by an exit-code display. For CSV it excludes a path explicitly disclosed as a temporary file outside the packet. Both corrections were identified after inspecting live evidence, so they are reported as a sensitivity analysis.

[Protocol and fixture descriptions](README.md) · [Case measurements, meter components, role totals and receipt hashes](results.json)
