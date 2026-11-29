# What Superpowers did differently

On the three-job coding queue, Superpowers used 865,059 raw tokens to pass the same 75 independent checks as deployed at 2,870,968. Of the 2,005,909-token difference, 1,929,887 tokens were cache reads. Its worker needed 15 model requests to finish. The deployed worker needed 42. Each extra request can read the earlier prompt, tool output and conversation again. The native meter measures the tokens in that history. It cannot say which instruction caused a worker to make its next call. [Queue receipts and private grades](../study-008/scb-results.json) · [Anthropic prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching)

| Three-job queue, worker and fresh reader | Stock | Deployed | Superpowers |
| --- | ---: | ---: | ---: |
| Independent checks passed | 75/75 | 75/75 | 75/75 |
| Reader clarity, out of 5 | 3 | 4 | 4 |
| Model requests, worker / reader | 36 / 6 | 42 / 6 | 15 / 5 |
| Tool calls, worker / reader | 49 / 17 | 48 / 13 | 32 / 10 |
| Uncached input tokens | 84 | 100 | 40 |
| Cache-write tokens | 102,725 | 135,215 | 78,471 |
| Cache-read tokens | 2,043,555 | 2,679,026 | 749,139 |
| Output tokens | 58,546 | 56,627 | 37,409 |
| **Total raw tokens** | **2,204,910** | **2,870,968** | **865,059** |

Requests count distinct native assistant message IDs with usage. Tool calls count distinct tool-use IDs. Every reader correctly named the code and public test for each job and reran all three tests. The original grader gave each reader zero reruns because each grouped multiple checks in one shell call. A second check matched each shell invocation to its actual output. [Positive and negative grader controls](../../experiments/study8-reader-evidence/README.md)

## What the worker and reader could see

The Superpowers worker wrote one `QUEUE.md` and linked it from the root README. Each entry named the implementation, the public and regression tests, their results and a decision about the contract. Deployed recorded three queue items and three completed task records alongside the session page and result log. Stock left a README without a link to a queue plan. The fresh reader gave the Superpowers and deployed handovers the same clarity score. [Saved Superpowers queue](C:/tmp/h6/study8-queued-edits-20261129/r1-queued-edits-superpowers-windows/repo/QUEUE.md) · [Independent reader grades](../study-008/scb-results.json)

The Superpowers startup made 15 skills available. The worker and reader invoked zero additional skills and delegated zero jobs in this run. The worker wrote its first production edit before its first test-file write. The deployed worker invoked its queue skill once. Buying fewer requests while leaving a short, runnable handover is the behavior worth testing here. Attributing that result to test-driven development or subagents would require a different experiment. [Worker receipts and source hashes](../study-008/scb-results.json)

The fresh four-way run repeated this pattern. Superpowers passed 75/75 in 23 worker requests and 1,239,502 total tokens. Deployed took 31 requests and 1,933,979 tokens. The candidate took 36 and 2,408,729. The first worker inputs were 23,692 for Superpowers, 23,959 for deployed and 24,128 for the candidate. Those starting inputs were within 436 tokens of one another. Superpowers again wrote a root `QUEUE.md` that named the order and the test for each job. Its worker made 32 tool calls with no skill invocation or agent delegation. Its fresh reader cited three of three jobs and gave clarity 4/5. The two queue trials used different role limits, so each comparison uses peers from the same trial. [Fresh four-way comparison](RESULTS.md) · [Fresh Superpowers handover](C:/tmp/h6/study8-four-arm-candidate-20261129-run-d164eba46de1/r1-queued-edits-superpowers-windows/repo/QUEUE.md)

Upstream v7.0.2 tells an author to identify the files for a step, specify how to test it, and check the actual command output before claiming success. The plan execution skill also asks the worker to read the plan and preserve its progress. The candidate borrows the file-and-command handover and groups independent reads and record keeping. It keeps the existing session record as the single place to look for queued work. [Writing plans](https://github.com/obra/superpowers/blob/22f0b46/skills/writing-plans/SKILL.md) · [Executing plans](https://github.com/obra/superpowers/blob/22f0b46/skills/executing-plans/SKILL.md) · [Verification before completion](https://github.com/obra/superpowers/blob/22f0b46/skills/verification-before-completion/SKILL.md)

## Where the ranking changed

| Other matched work | Stock | Deployed | Superpowers |
| --- | ---: | ---: | ---: |
| Numerical queue, owner controls passed / failed / unexercised | 4 / 4 / 4 | 8 / 1 / 3 | 1 / 5 / 6 |
| Numerical results independently recomputed | 6/6 | 4/4 | 7/7 |
| Recomputed results also cited in the project | 0/6 | 1/4 | 4/7 |
| Total raw tokens, numerical queue | 1,344,699 | 2,478,902 | 3,244,243 |
| All 21 matched public changes, individual checks passed | 1,286/1,588 | 1,285/1,588 | 1,329/1,588 |
| Same changes, strict checkpoints passed | 1/21 | 1/21 | 1/21 |
| Same changes, raw tokens | 32,022,696 | 47,628,092 | 33,269,597 |
| Same changes, model requests | 350 | 495 | 367 |

Superpowers used 128 fewer requests and 14,358,495 fewer raw tokens than deployed on the 21 public changes. Cache reads account for 13,749,146 of those tokens. It used 1,246,901 more raw tokens than stock. Its correctness lead over deployed came from file backup, with 170 checks passed versus 91 there. Deployed led 1,194 to 1,159 on the other four problems together. These totals count repeated regression checks when the official suite calls them again. [Request attribution and exact meters](../study-008/TOKENS.md) · [Results by problem](../study-008/FINDINGS.md)

Superpowers started two runs in the owner chat on the numerical queue. Deployed saved the plan, respected the initial hold, ran the baseline first and followed a reorder. On the first ten public changes Superpowers invoked its test-driven development skill four times. The static three-job coding queue had no invocation of that skill. [Numerical queue outcomes](../study-008/REPORT.md) · [Official checkpoint outcomes](../study-008/SLOPCODE.md)

The written tests also exposed a quality trade-off. A Superpowers interval regression assumed a particular error took precedence when an input violated two rules. It failed on the clean reference. Another test in the same file correctly caught unsupported large integers. Running each named test twice against both implementations preserved that detector and exposed the false alarm. [Per-test replay on the submitted suites](../../experiments/study8-test-granularity/README.md)
