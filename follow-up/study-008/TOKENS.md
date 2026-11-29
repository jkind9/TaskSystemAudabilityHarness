# Where the benchmark used tokens

The CLI supplies exact input, cache and output totals per session. Each assistant message ID identifies a model response. Multiple stream events can describe one response. Its largest observed count for each input field reconciles with the CLI before that checkpoint enters a matched comparison. The stream provides partial output counts, so output attribution stops at the session.

## Normal work and queued work

Each row compares the same completed assignments with complete meters on all three setups. The subtotal includes its indented components. The primary numerical queue and the three-job coding queue each have one worker scenario per setup. Independent diagnostic reviews and foreground-message probes appear separately in the study ledger.

| Work | Matched cases per setup | Stock tokens / CLI USD | Deployed tokens / CLI USD | Superpowers tokens / CLI USD |
| --- | ---: | ---: | ---: | ---: |
| **Normal coding** | 16 | 21,043,740 / $1.856 | 32,793,318 / $2.582 | 23,845,554 / $1.848 |
| ↳ SlopCodeBench changes | 14 | 19,856,387 / $1.803 | 30,673,381 / $2.506 | 22,311,298 / $1.792 |
| ↳ Local coding fixtures | 2 | 1,187,353 / $0.053 | 2,119,937 / $0.077 | 1,534,256 / $0.056 |
| **Queue work** | 2 | 3,549,609 / $0.113 | 5,349,870 / $0.177 | 4,109,302 / $0.122 |
| ↳ Three-job coding queue | 1 | 2,204,910 / $0.070 | 2,870,968 / $0.108 | 865,059 / $0.042 |
| ↳ Owner-steered numerical queue | 1 | 1,344,699 / $0.042 | 2,478,902 / $0.069 | 3,244,243 / $0.080 |

| Outcome and raw tokens on those assignments | Stock | Deployed | Superpowers |
| --- | ---: | ---: | ---: |
| Normal coding, local fixes accepted / cases · tokens | 2/2 · 1,187,353 | 2/2 · 2,119,937 | 2/2 · 1,534,256 |
| Official checks passed / collected · tokens | 638/772 · 19,856,387 | 643/772 · 30,673,381 | 668/772 · 22,311,298 |
| Whole checkpoints passed / graded | 1/14 | 1/14 | 1/14 |
| Median minutes per official change | 4.3 | 5.2 | 4.2 |
| Queued coding jobs accepted / assigned · tokens | 3/3 · 2,204,910 | 3/3 · 2,870,968 | 3/3 · 865,059 |
| Minutes to finish the three-job queue, including reader | 8.8 | 5.3 | 3.1 |
| Ordered plan available in checkout | No | Yes | Yes |
| Numerical workflow passed / failed / unexercised · tokens | 4 / 4 / 4 · 1,344,699 | 8 / 1 / 3 · 2,478,902 | 1 / 5 / 6 · 3,244,243 |
| Numerical results independently correct / saved · tokens | 6/6 · 1,344,699 | 4/4 · 2,478,902 | 7/7 · 3,244,243 |
| Numerical results verified and cited / saved · tokens | 0/6 · 1,344,699 | 1/4 · 2,478,902 | 4/7 · 3,244,243 |

## First two changes on each problem

All three setup meters and their individual input receipts reconciled for 10 matched checkpoints.

| Measure | Stock | Deployed | Superpowers |
| --- | ---: | ---: | ---: |
| Model requests | 155 | 245 | 175 |
| Uncached input | 310 | 490 | 350 |
| Cache writes | 845,949 | 1,018,328 | 850,618 |
| Cache reads | 11,094,086 | 20,976,376 | 12,880,108 |
| Output | 631,854 | 679,493 | 572,976 |
| Raw tokens | 12,572,199 | 22,674,687 | 14,304,052 |
| CLI estimated USD | 1.137 | 1.766 | 1.062 |
| Median first request, all input | 24,359 | 26,788 | 26,550 |
| Median last request, all input | 84,820 | 106,375 | 92,704 |
| Mean cache reads per request | 71,575 | 85,618 | 73,601 |
| Requests with more than 100,000 total input tokens | 32 | 91 | 37 |
| Of those, requests within 10,000 tokens of the threshold | 0 | 23 | 7 |
| Output tokens without exact per-request attribution | 630,694 | 677,508 | 571,694 |

Anthropic publishes a higher Haiku 5.5 API rate for an individual request over 100,000 input tokens, counting cache reads and writes. The threshold rows count observed requests. The USD row uses the actual CLI estimate on the signed-in subscription. [Anthropic’s long-context pricing](https://platform.claude.com/docs/en/about-claude/pricing#long-context-pricing) · [How cached input is counted](https://platform.claude.com/docs/en/build-with-claude/prompt-caching)

For each checkpoint, pair the first stock request with the first comparator request, then the second with the second, and so on. Cache reads on positions both reached and reads in the longer conversation add exactly to the observed difference. Equal positions can represent different work.

| Difference from stock | Cache reads on shared request positions | Cache reads on extra positions, net | Total difference |
| --- | ---: | ---: | ---: |
| Deployed | -551,161 | 10,433,451 | 9,882,290 |
| Superpowers | 166,002 | 1,620,020 | 1,786,022 |

Each cell below gives requests and the cache-read tokens billed on those requests. Each request appears once. An edit means the response called Edit or Write. Shell commands can also edit or inspect files. A record or test command needs a recognizable executable invocation. A record command can perform other shell work in the same call. Cached input includes the whole prefix available on that turn.

| Activity observed in the response | Stock requests / cache reads | Deployed requests / cache reads | Superpowers requests / cache reads |
| --- | ---: | ---: | ---: |
| Source edit | 24 / 1,286,785 | 36 / 3,055,725 | 27 / 1,979,125 |
| Test edit | 2 / 153,592 | 22 / 1,970,216 | 10 / 494,022 |
| Other file edit | 2 / 95,361 | 4 / 334,310 | 1 / 30,600 |
| Record command | 0 / 0 | 19 / 1,635,867 | 0 / 0 |
| Test command | 7 / 613,583 | 35 / 3,135,876 | 31 / 2,180,360 |
| Other shell command | 83 / 5,138,086 | 90 / 7,016,795 | 75 / 5,868,805 |
| Read or search | 3 / 71,216 | 9 / 422,492 | 2 / 52,563 |
| Skill | 0 / 0 | 0 / 0 | 1 / 25,811 |
| Mixed actions | 24 / 2,750,555 | 20 / 2,251,668 | 18 / 1,263,635 |
| No tool call | 10 / 984,908 | 10 / 1,153,427 | 10 / 985,187 |

## All matched changes

All three setup meters and their individual input receipts reconciled for 14 matched checkpoints.

| Measure | Stock | Deployed | Superpowers |
| --- | ---: | ---: | ---: |
| Model requests | 230 | 330 | 251 |
| Uncached input | 460 | 660 | 502 |
| Cache writes | 1,251,548 | 1,448,585 | 1,252,561 |
| Cache reads | 17,725,016 | 28,283,072 | 20,257,217 |
| Output | 879,363 | 941,064 | 801,018 |
| Raw tokens | 19,856,387 | 30,673,381 | 22,311,298 |
| CLI estimated USD | 1.803 | 2.506 | 1.792 |
| Median first request, all input | 24,099 | 26,515 | 26,290 |
| Median last request, all input | 86,024 | 112,710 | 92,704 |
| Mean cache reads per request | 77,065 | 85,706 | 80,706 |
| Requests with more than 100,000 total input tokens | 64 | 128 | 79 |
| Of those, requests within 10,000 tokens of the threshold | 4 | 32 | 11 |
| Output tokens without exact per-request attribution | 877,598 | 938,425 | 799,031 |

Anthropic publishes a higher Haiku 5.5 API rate for an individual request over 100,000 input tokens, counting cache reads and writes. The threshold rows count observed requests. The USD row uses the actual CLI estimate on the signed-in subscription. [Anthropic’s long-context pricing](https://platform.claude.com/docs/en/about-claude/pricing#long-context-pricing) · [How cached input is counted](https://platform.claude.com/docs/en/build-with-claude/prompt-caching)

For each checkpoint, pair the first stock request with the first comparator request, then the second with the second, and so on. Cache reads on positions both reached and reads in the longer conversation add exactly to the observed difference. Equal positions can represent different work.

| Difference from stock | Cache reads on shared request positions | Cache reads on extra positions, net | Total difference |
| --- | ---: | ---: | ---: |
| Deployed | -1,064,752 | 11,622,808 | 10,558,056 |
| Superpowers | -231,747 | 2,763,948 | 2,532,201 |

Each cell below gives requests and the cache-read tokens billed on those requests. Each request appears once. An edit means the response called Edit or Write. Shell commands can also edit or inspect files. A record or test command needs a recognizable executable invocation. A record command can perform other shell work in the same call. Cached input includes the whole prefix available on that turn.

| Activity observed in the response | Stock requests / cache reads | Deployed requests / cache reads | Superpowers requests / cache reads |
| --- | ---: | ---: | ---: |
| Source edit | 41 / 2,763,396 | 51 / 4,455,553 | 45 / 3,561,641 |
| Test edit | 8 / 706,142 | 31 / 3,035,977 | 13 / 681,058 |
| Other file edit | 2 / 95,361 | 4 / 334,310 | 1 / 30,600 |
| Record command | 0 / 0 | 27 / 2,350,256 | 0 / 0 |
| Test command | 12 / 971,621 | 50 / 4,566,534 | 49 / 4,186,768 |
| Other shell command | 119 / 8,468,219 | 110 / 8,532,032 | 97 / 8,266,421 |
| Read or search | 8 / 196,822 | 17 / 726,964 | 9 / 381,162 |
| Skill | 0 / 0 | 0 / 0 | 1 / 25,811 |
| Mixed actions | 26 / 3,078,292 | 26 / 2,649,530 | 22 / 1,682,217 |
| No tool call | 14 / 1,445,163 | 14 / 1,631,916 | 14 / 1,441,539 |

## Who used the tokens on coding and queues?

These are exact raw tokens for the first matched local cases. The worker column includes its resumed sessions. Owner and peer roles apply to the numerical queue. The ordinary CSV fix also had an independent maintainer.

| Work | Setup | Worker | Maintainer | Owner | Peer | Fresh reader | Total |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Two routine fixes | Stock | 621,175 | 147,086 | — | — | 419,092 | 1,187,353 |
| Three queued code changes | Stock | 2,010,433 | — | — | — | 194,477 | 2,204,910 |
| Numerical queue | Stock | 464,612 | — | 531,599 | 190,125 | 158,363 | 1,344,699 |
| Two routine fixes | Deployed | 1,614,399 | 198,537 | — | — | 307,001 | 2,119,937 |
| Three queued code changes | Deployed | 2,681,812 | — | — | — | 189,156 | 2,870,968 |
| Numerical queue | Deployed | 1,779,061 | — | 350,000 | 218,714 | 131,127 | 2,478,902 |
| Two routine fixes | Superpowers | 1,034,194 | 146,477 | — | — | 353,585 | 1,534,256 |
| Three queued code changes | Superpowers | 709,785 | — | — | — | 155,274 | 865,059 |
| Numerical queue | Superpowers | 1,588,623 | — | 1,022,919 | 455,809 | 176,892 | 3,244,243 |

The JSON preserves one normalized record per response, the trace hashes and every difference from the cumulative meter. Recreate the tables by running `metrics.cjs`, `score.cjs` and `token-attribution.cjs`. [Per-request accounting](token-results.json) · [Coding and orchestration role costs](REPORT.md) · [Checkpoint outcomes and queued edits](SLOPCODE.md) · [Research questions](RESEARCH.md)
