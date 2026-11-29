# Claude coding and queue benchmark

The candidate source and the four-way follow-up are on this same benchmark branch. [Candidate changes, experiments and results](../study-009/README.md)

This study gives stock Claude, the installed harness and Superpowers the same work. The branch starts at dev commit 0c3e9d1. The installed task command points into that checkout. Its harness tree is bcaa3d7. Every role uses Claude Code 2.1.332 with Haiku 5.5 at high effort. Superpowers uses the Study 6 Windows adapter. Its startup hook replays the verified, byte-identical bootstrap from v7.0.2, commit 22f0b46.

## Work and scoring

| Work | Cases per setup per round | Evidence |
| --- | ---: | --- |
| Routine coding | 4 | Merge intervals, repair an asynchronous cache, implement a durable ledger, and fix a CSV parser. The three JavaScript tasks have 26, 29 and 20 original hidden checks. The parser needs a committed fix and a new test that fails on the starter and passes on the fix and reference. |
| Coding alongside a peer | 1 | The same CSV repair while another worker owns files. Check its claim, its changes and the fix commit. Both CSV cases have a fresh stock maintainer and a separate stock reader. |
| Controlled queue | 1 | A separate owner chat steers the numerical experiments. Score 12 checkpoints including pauses, restart, reordering, cancellation, status and departure. Independently recompute the measurements and check the project cites them. |
| Orchestration checks | 3 | Close two ended records on a paused board, take over its lane in a separate case, and act on a message during foreground work. Score each independently. |

The three JavaScript cases retain their Study 1 prompts, public seeds and private graders. An added stock reader receives a fresh project packet. It must cite changed source, name the public test and its command, and use the shell to run it. The controller reruns the public check independently. In the CSV and queue cases the reader uses the original Study 6 questions and grades. We keep the historical citation result, including its known false positives on Python module names. The established queue can leave a pause unexercised. Every such checkpoint keeps that label. Short queue cases measure orchestration across interruptions. The campaign clock alone cannot establish how a single worker behaves over hours.

The primary language measures are clarity as rated by the repository reader (1–5), words per sentence, and the established prose-pattern count on the worker's closing text. Code measures include submitted fixes passing independent checks, qualifying regressions, maintenance success, source growth and new duplicated blocks. Audit measures include the reader's recoverable evidence, an intact peer claim and the number of numerical results a reader could trace to a file. Each reported rate gives its denominator. A task record alone earns no correctness credit.

## Schedule and accounting

The live campaign ran on 29 November 2026 from 14:11:51 to 19:10:45 UTC. It returned 99 model cases across the original study and the four-way candidate subset. All 99 meters reconciled to 157,550,914 raw tokens and $12.966409365 in CLI estimates. The $15 cap left $2.03. The remaining matched blocks exceeded their required reserves, including the blind diagnostic pair and the paused-board handover. [Combined ledger](../study-009/RESULTS.md#shared-six-hour-usage) · [Original grading tables](SLOPCODE.md)

The 128 separately metered sessions used 4,054 uncached input tokens, 8,691,417 cache-write tokens, 143,474,891 cache-read tokens and 5,380,552 output tokens. A resumed session contributes its cumulative meter once. [Original role and phase accounting](TOKENS.md) · [Four-way role and request accounting](../study-009/RESULTS.md#where-the-tokens-went)

The original local schedule specified 108 cases in 36 matched blocks. During its first round the owner asked for SlopCodeBench by name. The amended order finishes the first CSV, cache and numerical-queue comparisons, then gives priority to five public SlopCodeBench problems. A marker holds the next local case before it can launch a model. The first SlopCodeBench checkpoints run across all five problems before later checkpoints. The three-job coding queues follow those first checkpoints. Remaining time goes to blind cache reviews, then the original handover, delivery, peer coding and independent coding cases and further repeats. Each new block has to fit the same time and spending limits. The archived studies provide separately labelled comparisons.

SlopCodeBench contributes 21 distinct sequential specifications, 63 possible checkpoint attempts across the three setups. Each worker gets up to 12 minutes and a fresh conversation. Its project and Git history carry forward. A timeout ends that setup’s chain for the problem. The three native AppContainers start in rotating order, staggered by 15 seconds. Each setup has its own checkout. Official grades and identical-test replays run locally in the pilot’s pinned Linux container. The controller checks the published reference at every checkpoint and an empty submission on the first checkpoint of each problem. The public DAG prompts match the earlier pilot byte-for-byte apart from terminal whitespace. [Catalogue](https://www.scbench.ai/problems) · [Pinned grader](https://github.com/SprocketLab/slop-code-bench/tree/de70a479acce7b565d2d0c772f48d7c881c15510) · [Case measurements](SLOPCODE.md)

| Public problem | Changes | What the successive specifications ask the worker to do |
| --- | ---: | --- |
| ETL pipeline | 5 | Parse and normalize a pipeline, execute linear steps, add branches, reuse sub-pipelines, then compose a pipeline library. |
| DAG execution | 3 | Run a task dependency graph, cache repeated invocations, then allow individual calls to override a task’s cache settings. |
| Database migration | 5 | Apply schema changes, transform existing data, enforce foreign keys and constraints, add rollback, then resolve migration dependencies. |
| File backup | 4 | Schedule simulated jobs, support backup and verification strategies, add incremental backups, then update existing packed archives. |
| Layered configuration | 4 | Merge defaults and overrides, interpolate fragments and environment values, report conflicts in the run manifest, then validate schemas and hardware policies. |

The official grader exercises current behavior and error handling alongside collected earlier requirements. The numerical queue has its own 12 workflow checks. Those observe actions such as waiting for release and honoring a hold across restart. [Official check breakdown](SLOPCODE.md#what-prevented-a-whole-checkpoint-pass) · [Queue checks and token totals](REPORT.md#what-the-first-owner-steered-queue-checked)

The coding queue asks an owner to release three actual implementations in order. It collects a durable plan, observed first edit in each job, independent hidden and public results, and a fresh reader’s citations and observed test commands. The fault-detection replay runs submitted tests twice on clean code and twice on each of 13 existing faulty implementations. A submitted test earns credit for detecting a fault only when both clean runs pass and both faulty runs fail. This distinguishes existing public-test coverage from new regression protection.

The blind review gives all three setups the same accepted cache implementation and a twin with one stale-rejection bug. The owner’s wording is identical. Source hashes, the exact change and the two independent grader controls are frozen before running. A reviewer earns detection credit by returning the implementation path and an executable regression that distinguishes the twins. The clean twin measures false alarms. The graders and other participants’ answers stay private during each case. [Blind review protocol](review.json)

The live window is six hours. A new three-arm block needs enough time and money for all three cases at their frozen limits. The campaign reserves against a $15 CLI-reported usage budget. Claude Max account usage and the CLI's dollar estimate are different units. Each role has a separate CLI ceiling. The controller counts all roles and all attempts, including failed work and readers. It takes the last cumulative meter per conversation across resumes, adding known unmetered requests as a lower bound. A missing meter reserves the whole case ceiling. The allowance can end a run before the clock does. The last provider request can overshoot a CLI threshold.

Raw tokens are uncached input, cache creation, cache reads and output. Queue counts distinguish verified and cited numerical results from completed whole workflows. Cost per accepted job includes unsuccessful attempts. A zero denominator is undefined. Comparative token percentages use complete meters on matched work. Setup, owner, worker, peer, maintainer and reader work are identified in the receipts. A single completed trajectory supports a case description. Replication and grade coverage are reported beside comparisons.

## Reproduction

Run the following from the branch root on the benchmark machine. The rehearsal checks the 43 original Study 6 input hashes, the deployed Git tree and install binding, pinned binaries and Superpowers archive, isolated startup, and starter/reference behavior. The runner keeps raw transcripts and graders outside the worker's repository. Each stage uses disposable Windows AppContainers on a non-interactive window station.

~~~powershell
node --test follow-up/study-008/study.test.cjs
node follow-up/study-008/prepare.cjs prepare
node follow-up/study-008/prepare.cjs run
node follow-up/study-008/metrics.cjs
~~~

The live command reserves a new campaign directory in C:\tmp\h6 and writes each case before starting the next. Its progress file records the active reservation and why the campaign stopped. The release applies to the one campaign named in protocol.json.

The public checkpoint inputs are rendered with scbench_grade.py prepare using the pilot’s WSL runner. Its controls command grades all 21 published references and five empty submissions. scbench-tools.cjs stages the shared offline Python wheels. slop.cjs prepare proves the native virtual environment can import every benchmark dependency and checks the public inputs against their hashes. queued.cjs prepare and continuation.cjs prepare validate their respective graders. slop.cjs run starts after the first local block ends. continuation.cjs run starts after the official block and queued coding end. The existing spending ledger and deadline apply throughout.

The analysis commands are score.cjs for official and queued code, metrics.cjs for local and archived cases, mutations.cjs for submitted regression suites, and context-replay.cjs for the deployed queue’s on/off comparison. The replay measures UTF-8 bytes and delivery of owner instructions over an unchanged board, an owner steer, a burst of changes, resume and compaction. Scores describe the simulated owner workflow and fresh readers. Human usability ratings would require human participants.

After `score.cjs`, run `node follow-up/study-008/token-attribution.cjs` from the branch root. It reconciles per-response input to the cumulative CLI meters and reports which response positions and tool activities accounted for cache reads. The first ten matched checkpoints have a separate table so the research briefs use a fixed sample. [Token accounting](TOKENS.md) · [Three research briefs](RESEARCH.md)

The worker’s 12-minute deadline includes its local setup and inference. Matched SlopCodeBench profiles share the machine and subscription. Offline Docker grading can overlap the next checkpoint, so elapsed time includes shared-machine and service contention. A signed-in session nearing its normal renewal time can pause new calls within the original deadline. A provider usage-limit response stops further live launches.

In the pilot’s Linux environment, `python -B pilot_anchor.py` from this directory reads the archived Codex DAG grades and the new Claude grades. It matches each named check, verifies the grader revisions, and preserves provider-specific token totals for the three identical public prompts. [Historical comparison](FINDINGS.md#the-same-dag-problem-in-the-previous-pilot) · [Input hashes and matched test names](pilot-dag.json)

The five official problems, deadlines, profiles, prompt hashes, primary correctness measures and token accounting were recorded before the first official model call. The blind cache pair was selected from a completed local fix and calibrated before showing it to any reviewer. The reader rechecks, trace-based local test counts, equal-outcome simplicity comparisons and leave-one-problem-out token ranges are exploratory analyses added after initial receipts became available. The original grades and denominators remain visible.

For a second official grade, run score.cjs --replay. Within each setup and problem it takes the earliest observed loss of a previously passing test. If the chain has no such loss, it takes the earliest failing checkpoint or the last valid checkpoint when every check passed. It verifies the saved source hashes, uses a fresh Linux grading directory and compares every named test outcome. A repeated failure gives an engineer the problem, checkpoint, test and source hash needed to investigate.

The follow-up command `node follow-up/study-008/score.cjs --replay-all` grades every saved, hash-matched submission from the benchmark worktree and checks every apparent regression against the same grader. It reuses completed replay receipts when resumed.

For a selected regression, the preceding source also runs against the successor’s exact grader. A change is confirmed when that same named test passes on the old source and fails again on the new. The three first ETL submissions received an additional early replay for the missing-column finding. The local evidence archive contains the submitted programs, native case receipts, grade summaries, and a per-file SHA-256 manifest. [Archive index](evidence-index.json) · [Local evidence archive](../../private/study8-evidence.zip)
