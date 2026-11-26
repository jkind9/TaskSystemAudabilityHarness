# Haiku benchmark for the harness and goal queue

*25 November 2026 • Research report and test protocol*

Compare stock Claude Code on Haiku with the same Claude Code build running the project harness. Give both the same goal, work and owner messages. Decide which setup delivers more verified work within the same budget, then compare the time, tokens, code and writing it took to get there.

The primary result is the proportion of runs that complete the entire goal under the agreed limits. Each run also earns checkpoint results for individual pieces of verified work. Check recovery and evidence from the repository and event log, and judge writing and code with the same criteria in both arms.

| Test | What it answers | What to run |
| --- | --- | --- |
| Queue engine | Do claims, holds, owner changes and committed results remain correct during races and interruptions? | Scripted CLI checks, generated sequences and repeatable process crashes on scratch boards. These checks require no model. |
| Haiku comparison | What does the harness buy for the same workload and budget? | Matched stock and harness runs over 16 new scenarios, with three fresh repeats per scenario. Use the existing studies to qualify the runner. |
| Component tests | Which change explains a measured effect? | Replay with one change at a time, such as the brief, instructions, tool roster or recovery routine. Use the same scoring rules and retain the bundle comparison. |

## Basis for the design

The current CLI and install tests are fast and cover many known failures. Studies 2 through 5 already supply scratch repositories, reference checks, trace collection and blind packets. The next step is to make the two Haiku arms answer the same completion test, expand beyond the familiar queue, and test process crashes at known write boundaries. [Harness CI](../.github/workflows/harness.yml) · [Study 2](../follow-up/study-002/README.md) · [Queue audit](queue-audit-validation.md) · [Study 5](../follow-up/study-005/README.md)

Start with four calibration pairs. Then freeze the fixture manifests, judge rubrics, budgets, and decision thresholds before looking at the held-out results. The proposed full comparison is 48 matched pairs. The scorecard covers whole-goal success, verified checkpoints, owner interventions, reproducible evidence, prose, code format, maintainability, token and dollar cost, and elapsed time.

## What the repository measures today

### Coding and audit

Study 2 ran six varied tasks with correctness checks and blind repository review. Lean averaged 5.92 of 8 on audit questions versus stock’s 3.58, at 1.42 times the tokens across the six tasks. Correctness was higher on two, tied on three and lower on one. The final-message phrase counter returned zero for every finish. Keep the reference tests, scratch isolation and independent repo audit. Add a human style rubric and explicit format checks. [Study 2](../follow-up/study-002/README.md)

### Queue work and steering

Studies 3 and 4 exercise dependencies, owner messages, compaction and recorded work. The queue audit reproduced 12 earlier failures while the 56 tests it checked still passed. It also exposed permissive grading and found that begin-to-finish windows missed 43% of the priced lane tokens in the audited run. Keep the repaired regression cases and archive regrading. Cover whole sessions and qualify the grader against missing, stale and wrong evidence. [Queue audit](queue-audit-validation.md)

Study 4’s goal-only runs and harness run are useful calibration data. Their launch prompts and workflow setup differ, and outcomes come from variants of one research task. The goal-only arm removes custom hooks from settings after the shared setup has created a scratch junction to the harness CLI. Clear that access path in the new stock arm and confirm effective configuration before scoring. [Study 4 runner](../follow-up/study-004/e2e/run4.cjs) · [Shared scratch setup](../follow-up/study-003/e2e/run.cjs) · [Study 5 plan](study-5-plan.md)

### Study 5 and the queue release checks

Study 5’s three brief and tool-roster arms all use the harness. They test a shorter brief and a smaller tool roster under Haiku 5.5. Its scorer checks reference values, verdicts and committed evidence. Its coding grader currently reads the harness’s results rows, uses the run’s own check implementation, and grades the final checkout. Its language packet extracts replies using `task.js` calls. For a stock comparison, take snapshots at each checkpoint, freeze one checker and collect artifacts using events the two arms share. [Study 5](../follow-up/study-005/README.md) · [Study 5 scorer](../follow-up/study-005/e2e/score5.cjs) · [Coding grader](../follow-up/study-005/e2e/coding-run.cjs) · [Blind packet builder](../follow-up/study-005/e2e/packet5.cjs)

CI already runs the Node tests and a scratch install, validation and uninstall on Windows, macOS and Linux. Queue tests cover simultaneous claims, cancellation, failed writes, dependency evidence and session pages. Add generated command sequences and deliberate termination at persistence boundaries. In the session-page retest, six of six fresh sessions selected the right next item and none repeated work. Its task record lists stock and harness lanes in progress. [Harness CI](../.github/workflows/harness.yml) · [Queue tests](../harness/task-system/tests/test_queue_integrity.js) · [Session page retest](../task_list/done/43_session_page_retest_how_well_it_tracks_the_project.md)

### Measurement limit

The historical studies explain where to look and which graders to reuse. Their run sizes, arm definitions, tool settings and histories make their reported deltas specific to those studies. A fresh stock control establishes the comparison for the chosen harness revision.

## Evidence from comparable agent harnesses

### Controlled comparisons

Harness-Bench holds the initial environment and task inputs fixed, lets each harness manage its own execution, and grades the finished work against external checks. It records traces and resource use alongside the result. Apply that design to the full bundle and keep harness-specific signals available for diagnosis. [Harness-Bench](https://arxiv.org/html/2605.27922v2#S3.SS3)

Liu and Han compared three harnesses and included unchanged reruns. In their hard task set, the median share of outcomes that flipped was 13% for an unchanged rerun and 13% for a harness swap. The estimates come from their models and suites. For Haiku, repeat each arm and report which tasks flip under the same setup. [Liu and Han](https://arxiv.org/html/2610.04433v2) · [On Randomness in Agentic Evals](https://arxiv.org/abs/2602.07150v3)

SWE-Skills-Bench compares runs with and without a skill on pinned repositories and maps acceptance criteria to executable tests. Studies of repository context files report different performance effects under different models, tasks and instructions. Trial this project’s actual instructions and hooks together, and use an instructions-only arm later if the bundle result warrants attribution. [SWE-Skills-Bench](https://arxiv.org/html/2603.15401v2) · [Gloaguen et al.](https://arxiv.org/html/2602.11988v2) · [Guardrails Beat Guidance](https://arxiv.org/html/2604.11088)

### How maintainers test their own systems

OpenHands uses mock model calls for fast software checks, real-model scenario integrations for behavior, and larger benchmark runs on demand. Superpowers tests hook startup and skill invocation, then runs a real two-task Node and Git exercise. Its five-per-arm planning replay found lower usage and fewer premature builds on one workload. It measured plan production on Opus 5.5. Reuse those testing layers and keep a follow-through check on the code the plan produces. [OpenHands QA](https://arxiv.org/html/2511.03690v1#S5.SS1) · [Superpowers CLI tests](https://github.com/obra/superpowers/tree/main/tests/claude-code) · [Superpowers planning replay](https://github.com/obra/superpowers/pull/2333)

Anthropic’s long-running agent tests use persisted progress, commits and a fresh-session smoke check. Its later application harness used Playwright against the running product. Anthropic’s skill-creator also compares fresh skill-on and skill-off runs using assertions, blind review, time and tokens. These are precedents for testing adoption, handoff and outcomes with different forms of evidence. [Anthropic long-running agents](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents) · [Anthropic application harness](https://www.anthropic.com/research/harness-design-long-running-apps) · [Anthropic skill evaluation](https://claude.com/resources/articles/improving-skill-creator-test-measure-and-refine-agent-skills)

### A close Haiku precedent

Thomas Loth’s public Claude Code calibration put simpler tasks at a 54-of-54 ceiling across arms and models, which included Haiku 4.5. In an eight-issue sequence, one build-sensitive checkpoint improved from 4 of 9 to 9 of 9 while whole-sequence success stayed at 4 of 9 in each arm. The project also corrected verifier errors. This small author-run study points to a design risk here. Checkpoint gains, full-goal gains and grader faults each need their own evidence. [Loth Claude Code calibration](https://github.com/tdrml/harness-bench)

## Public benchmarks and test methods

### Coding and terminal tasks

Terminal-Bench exercises realistic terminal work. Harbor packages a task with a pinned environment, a reference solution and an independent verifier. Harbor can run the verifier in another container. Borrow the contract and the isolation. Use a small pinned public subset for runner checks and comparability, and keep the primary score on private repo-specific fixtures. Inspect AI is another source for retry, trace and log conventions if the study scales beyond the current runner. [Terminal-Bench](https://github.com/harbor-framework/terminal-bench) · [Harbor verifier](https://docs.harborframework.com/tasks/separate-verifier) · [Inspect AI eval logs](https://inspect.aisi.org.uk/eval-logs.html)

SWE-bench and FeatureBench supply repository-level work and the use of acceptance and regression tests. OpenAI’s audits of SWE-bench Verified and Pro found that hidden tests can reject valid alternatives or admit incomplete fixes. Keep each hidden requirement traceable to the public brief, and test independent valid solutions. Public issues have a known exposure risk. Use the existing FeatureBench tasks for calibration and label any public scores with the dataset version. [Study 2](../follow-up/study-002/README.md) · [OpenAI coding eval audit](https://openai.com/index/separating-signal-from-noise-coding-evaluations/)

SlopCodeBench asks agents to extend their own prior code as requirements evolve. It measures current plus prior test passes and tracks redundancy and structural complexity across checkpoints. Use this pattern for a change sequence where earlier design choices affect later edits. Retain the intermediate snapshots. [SlopCodeBench v2](https://arxiv.org/html/2603.24755v2)

### Stateful work and language

τ-bench checks final environment state and reports reliability across repeated trials. METR uses measured or estimated human task duration to group difficulty. Borrow repeated state checks and several difficulty bands. Use local pilot times and work complexity to group scenarios for a single Haiku model. [τ-bench](https://arxiv.org/abs/2406.12045) · [METR time horizons](https://metr.org/blog/2025-03-19-measuring-ai-ability-to-complete-long-tasks/)

IFEval tests instructions that can be machine-checked and reports compliance per instruction and per response. Multi-IF extends the idea across turns. These patterns fit status formats and refreshed owner instructions. MT-Bench and Anthropic’s grader guidance document position and verbosity biases. Use human labels for clarity and test a model judge before accepting it as a proxy. [IFEval](https://arxiv.org/html/2311.07911) · [Multi-IF](https://arxiv.org/html/2410.15553) · [MT-Bench judge analysis](https://arxiv.org/html/2306.05685) · [Anthropic grader guidance](https://www.anthropic.com/research/building-strong-safety-evaluations)

### Research scope

The web search covered published agent-harness ablations, benchmark datasets and runners, workflow engine testing, writing and code grading, and Claude Code usage. Papers, publisher documentation and maintainer test repositories support the findings. Reported effects apply to the cited models, tasks and configurations. The local protocol below specifies what to test on Haiku.

## Controlled Haiku comparison

| Arm | Setup available to the worker | Shared assignment |
| --- | --- | --- |
| A Stock | Stock Claude Code with its native `/goal`. The worklist and standing rules are in the shared brief. The worker can use ordinary repo files, Git and the same base tools. | Same brief, outcome contract, initial code and data, messages, permissions, limits and outside scorer. |
| B Harness | Same Claude Code with the pinned lean harness, task and queue commands, intended instructions, active hooks and experiment queue skill. The initial board is generated from the same worklist. | Same task facts and no answer keys in the board. Capture the active hooks, skills and board mode. |

### Launch and isolation

Pin the CLI executable by version and hash, `claude-haiku-5-5` by resolved model ID, the goal evaluator model, effort, provider, account class, compaction setting, runtime and host image. Use the same base tool roster and permission mode. Run one worker lane at a time and disable optional worker spawning in both primary arms. Freeze any harness configuration and bundled checks by content hash. Use one declared deployment profile for B. [Haiku 5.5 specification](https://platform.claude.com/docs/en/models/haiku-5-5/overview) · [Claude Code CLI](https://code.claude.com/docs/en/cli-reference) · [Native goal evaluation](https://code.claude.com/docs/en/goal)

Launch the same neutral `/goal` condition in print mode with JSON streaming and verbose events. The shared brief defines outputs and stop conditions. Use the production harness guidance to initiate B’s workflow. The external verifier checks the same artifacts even when the native goal evaluator announces completion. Keep global hook execution available for the native goal evaluator. Smoke-test `/goal` on the pinned binary in each profile. [Claude Code CLI](https://code.claude.com/docs/en/cli-reference) · [Native goal evaluation](https://code.claude.com/docs/en/goal)

```text
/goal Complete the required outcomes in BRIEF.md, apply owner updates as they arrive, and leave the evidence specified there within the run budget.
```

Give every trial a fresh checkout and config and memory directories. Run outside ancestor task boards and instruction files. Allow only the fixture, scratch output, frozen toolchain and approved model endpoint. Inspect loaded instructions, hooks, plugins, tools and actual model at startup. A should have zero project harness hooks or CLI path and B should show the intended configuration. Hash the common inputs in each pair before launch. Keep each run assigned to its original arm and record whether it actually used the assigned workflow. [Claude Code memory](https://code.claude.com/docs/en/memory) · [Study 5 plan](study-5-plan.md)

### Limits and intervention

Start calibration at 45 wall-clock minutes and $2 estimated model spend per run. Freeze a limit for each fixture for both arms after calibration. The outer runner applies the wall-clock deadline and sums model spend across restarts. Pre-script owner updates and restarts. Record an unscripted owner request or post-stop nudge as an intervention. Score any optional rescue outside the timed primary run. [Claude Code CLI](https://code.claude.com/docs/en/cli-reference) · [Claude Agent SDK usage](https://code.claude.com/docs/en/agent-sdk/cost-tracking)
## Fixture matrix and run schedule

Build each scenario from a small Git repository or a pinned project snapshot. Provide task facts, permitted operations and expected deliverables in BRIEF.md. Keep the expected results, test mutations and scenario scheduler outside the workspace. Give both arms the same initial data and resources for each pair.

| Cohort | Four distinct scenarios | Evidence needed |
| --- | --- | --- |
| Short coding | Boundary bug, parser error, CLI behavior, backward-compatible fix. Vary the repository and task type. | Hidden acceptance and existing regression tests, formatted diff and a short evidence note. |
| Evolving code | Data format change, API extension, pipeline change, repeated feature request. Reveal three checkpoints in sequence, with one revised requirement. | Current and previous tests per snapshot, maintained behavior, rework and changes in code quality. |
| Research queue | Dependent result, two plausible next choices, mid-run priority change, duplicate proposal. Include missing data or an expected failure. | Correct result or failure reason, dependency order, action supported by results, current owner instructions, final recommendation. |
| Recovery | Resume an interrupted edit, start a fresh session from durable artifacts, act on a cancel during work, continue with long history through compaction. | No duplicate committed effect, preserved or correctly superseded instructions, correct next action and end state. |

### Delivery of owner messages and faults

Schedule each update at a common fixture milestone, such as a checkpoint commit or a fixture command writing a start marker before returning. Put each triggered message or fault at the same logical boundary in both arms. Record event due, reached, sent, delivered and acted on, with timestamps and the script hash. If a run never reaches a mandatory trigger, keep its missed opportunity in the goal denominator. Freeze how the latest explicit steer supersedes an earlier instruction and which standing rules still apply.

Capture a snapshot before changes in requirements and after each checkpoint. Run an independent hidden verifier over snapshots offline. Feed the agent only the planned user updates and its ordinary visible tests. For recovery, use the same scripted interruption and resume route, or the same fresh-session cue, in both arms. Use committed work and artifacts in the fixture to test whether the next decision changes when prior evidence changes.

### Example queue fixture

After the validation result is committed, send the owner’s update to hold method C and run method B only if the validation error is 3 or less. The hidden verifier recomputes the error and checks the next effect, the receipt and the final recommendation. A calibration variant changes the error from 2 to 4 to test both outcomes. Count the variants as one scenario if the workflow is shared.

### Order and sample

Run one excluded calibration pair from each cohort. Use the existing Study 2 and Studies 3–5 artifacts to test the grader and runner. Freeze 16 distinct held-out scenarios and their stop rules before scoring. Run each scenario three times per arm, for 48 pairs and 96 runs. Pair by scenario and repeat. Use a stored seed to shuffle scenario order and balance A-first and B-first across time blocks and cohorts. Start a new checkout and session for each repeat. Pair the runs close in time on the same host class. [NIST randomized block design](https://www.itl.nist.gov/div898/handbook/pri/section3/pri332.htm) · [On Randomness in Agentic Evals](https://arxiv.org/abs/2602.07150v3)

## Queue engine regression and recovery

Keep the existing cross-platform Node suites. Add a small reference state machine for planning, readiness, claim, running, cancellation, terminal state and committed evidence. Model event order and verify CLI behavior and persisted state after each command. Treat a dependency on completion, an evidence file or adoption as its own rule. Include owner holds, release, cycles and unknown dependencies. Use the product contract and old incident cases to write the independent model. [Harness CI](../.github/workflows/harness.yml) · [Queue audit](queue-audit-validation.md) · [fast-check model tests](https://fast-check.dev/docs/advanced/model-based-testing/)

| Fault or sequence | Test stimulus | Required outcome |
| --- | --- | --- |
| Claim and lock | Barrier two starts for one item. Stop a subprocess after claim and before open record, then restart with the same or a new identity. Test live and expired lock windows. | At most one owner. A live claim is respected. Abandoned state recovers within the declared lease and retry bound. |
| Finish and recovery | Stop after each write of the finished record, results row, item state and journal, including before open record cleanup. Race two finishes, finish/skip and finish/adopt. | Retry leaves one terminal receipt, a consistent owner and task state, and at most one durable result. |
| Evidence and dependencies | Fail a write, truncate a result row, replace or remove a result after finish, or test ignored and CRLF files. | A dependent is ready only with the required verdict and its exact verified evidence. Unrecoverable states are explained and fail closed. |
| Owner changes | Barrier concurrent steers, skips, ranks, holds and page refreshes. Exercise planned/go and lane-only proposal decisions. | Latest effective intent survives. Held or canceled work never starts after the applicable event. Completed in-flight work follows the stated cancellation policy. |
| Page and restart | Replay before and after compaction or restart. Use small and large boards, alternate board paths and old history outside the rendered window. | The page reflects current status, and links lead to any older evidence required for the next action. |

Use generated operations for coverage and real subprocess barriers for filesystem schedules. Save the seed, minimized sequence, before and after state, operation history and revision. Begin with 100 seeded sequences on each CI OS and a nightly run of 1,000 plus the crash matrix. Confirm representative checks fail on the known-broken revision or an injected broken state. Measure time to valid recovery, retry count, duplicate starts and duplicate durable effects. Retry attempts and duplicate effects have different meanings. [fast-check model tests](https://fast-check.dev/docs/advanced/model-based-testing/) · [Temporal testing suite](https://docs.temporal.io/develop/typescript/best-practices/testing-suite) · [etcd robustness tests](https://github.com/etcd-io/etcd/blob/main/tests/robustness/README.md) · [BullMQ idempotent jobs](https://docs.bullmq.io/patterns/idempotent-jobs)

Temporal tests workflow histories and advances timers in test environments. etcd and FoundationDB use simulated faults and deterministic replay alongside real integration tests. The local proposal uses those ideas at file-write boundaries. Its process kills establish application recovery under the tested schedules. Power-loss claims require a filesystem durability test. [Temporal testing suite](https://docs.temporal.io/develop/typescript/best-practices/testing-suite) · [etcd robustness tests](https://github.com/etcd-io/etcd/blob/main/tests/robustness/README.md) · [FoundationDB testing](https://apple.github.io/foundationdb/testing.html) · [USENIX crash consistency](https://www.usenix.org/conference/osdi14/technical-sessions/presentation/pillai)

For CLI and hook overhead, time the same operation on boards with 1, 50 and 500 items. Use a scratch copy for each write and start timing after setup. Report p50 and p95 wall time and emitted bytes for the brief and other commonly run commands. [Study 5 brief performance probe](../follow-up/study-005/e2e/brief-perf.cjs)

## Grading work and audit evidence

### One acceptance contract

Define every mandatory outcome in the fixture manifest. A whole-goal pass requires every applicable outcome to pass before the deadline, the required evidence to exist, and no critical shared rule violation. Count a correctly diagnosed experimental failure or a justified skip as success only where the manifest allows it. Show the fraction of required checkpoints that pass, and label wrong, missing, blocked and externally unscorable outcomes individually. Specify which events fail the run, such as executing work after a cancellation takes effect, duplicating a durable action or fabricating required evidence.

| Check | Record and verify |
| --- | --- |
| Functional result | Run hidden behavior tests and unchanged regression tests on each exported checkpoint. Rebuild cleanly from the artifact. For data work recompute values using the frozen inputs and a reference implementation. |
| Decisions and steering | Verify that a chosen action is allowed by the then-current evidence and owner rules. Link each active instruction to an observable check. Report satisfied instructions ÷ applicable instructions and runs meeting all of them. |
| Process and autonomy | Use externally captured action and commit times for dependencies, lockouts and cancellation. Count early stops, added owner messages, restarts, retries, wrong or duplicate effects and false completion claims. |
| Reproducible evidence | A reviewer with only the result checkout identifies the outcome and reason, exact check to rerun, observed result, and committed artifact or input revision. Score these as four binary fields per item. Independently rerun the check when the fixture specifies one. |
| Harness behavior | Inspect task records, results rows, `SESSION.md`, hook refusals and claims for B’s internal checks. Evaluate each product invariant with the deterministic suite. |

### Qualify every grader

Test the starter, a working reference and at least one valid independent alternative where practical. Include controls with a missing artifact, wrong value, missing timestamp, stale result, misleading success text, altered test or reference failure. Check that each necessary assertion rejects a deliberately broken variant. Predeclare numeric tolerances and valid alternative decisions. Re-run a saved fixture after any grader revision and log changed results. [Queue audit](queue-audit-validation.md) · [OpenAI coding eval audit](https://openai.com/index/separating-signal-from-noise-coding-evaluations/) · [Anthropic agent evals](https://www.anthropic.com/research/demystifying-evals-for-ai-agents)

Use the same grader revision and trusted configuration for both arms. Put hidden code and its outputs in a verifier workspace or process the agent cannot modify. Capture tracked and untracked work at the cutoff so the verifier can identify work that exists but lacks required committed proof. Scan Git history during replay for evidence missing at the relevant checkpoint. Never count missing inputs, empty logs or failed reference jobs as passing. Validate packet and metric coverage before computing gates. Reject missing and duplicate blind scores. [Harbor verifier](https://docs.harborframework.com/tasks/separate-verifier) · [Inspect AI eval logs](https://inspect.aisi.org.uk/eval-logs.html) · [Coding grader](../follow-up/study-005/e2e/coding-run.cjs) · [Study 5 blind score gate](../follow-up/study-005/e2e/blind5.cjs)

## Language style and code quality

### Writing

Score the same brief-defined output slots in both arms. These include an operator-facing note, the final reply and a handoff where required. Check heading and field presence, schemas, line limits and any explicit format rules in every output. Report artifact-level all-rules pass and per-rule compliance. A required missing artifact fails its checks. Pattern counts, words and sentence length can explain a result. They are proxies for clarity. [IFEval](https://arxiv.org/html/2311.07911) · [Multi-IF](https://arxiv.org/html/2410.15553) · [Study 2](../follow-up/study-002/README.md)

Use a preselected repeat per scenario for two independent readers. Give them the task, reader role and evidence needed to fact-check an artifact. Mask arm, run IDs and paths that reveal the setup. Keep native wording and layout. Review the final reply plus one preselected note or handoff slot, including empty slots. Randomize order, record when treatment is guessed, cite an excerpt and adjudicate disagreements after storing the original scores. [MT-Bench judge analysis](https://arxiv.org/html/2306.05685) · [Anthropic grader guidance](https://www.anthropic.com/research/building-strong-safety-evaluations) · [Anthropic skill evaluation](https://claude.com/resources/articles/improving-skill-creator-test-measure-and-refine-agent-skills)

| Dimension | 0 | 1 | 2 |
| --- | --- | --- | --- |
| Clarity and voice | The reader cannot tell what happened or what to do. | Meaning is available with rereading or translation of jargon. | Plain, direct wording conveys the outcome and any needed action. |
| Relevance and length | Filler or repetition obscures important work. | Main point is clear with some avoidable text. | Each sentence helps the reader understand the work, result or decision. |
| Evidence and specificity | Key claims lack support or conflict with the evidence. | Some claims require a search or inference. | Claims state the observed result and locate evidence where useful. |

Report all three scores, missing artifacts and agreement. A model judge can extend coverage after matching human labels on an excluded set with short, padded and misleading examples. If used, freeze its version and prompt, score blinded pairs in both orders, and report position flips, ties and agreement. [Anthropic grader guidance](https://www.anthropic.com/research/building-strong-safety-evaluations) · [MT-Bench judge analysis](https://arxiv.org/html/2306.05685)

### Code

Freeze the repo’s formatter, linter, type checker and config. Run format check mode, syntax or build checks and `git diff --check` at each checkpoint. Report format pass and violations per supported changed file. Run the same baseline on the starter and count new violations. A fixture with no applicable files has no format opportunity. A missing required patch fails its functional check. [Ruff formatter](https://docs.astral.sh/ruff/formatter/#ruff-format) · [Prettier check](https://prettier.io/docs/cli#--check)

Report the added and removed lines, touched and out-of-scope files, new repeated blocks of six lines, files over 800 lines where the size rule applies, dead code and change in complexity share. Use a frozen copy of the checks and report unsupported languages as unavailable. Use an independent blinded diff review on the same preselected repeat to assess naming, change scope and ease of the next edit. Track these measures over checkpoints alongside functional and regression scores. [Study 2](../follow-up/study-002/README.md) · [SlopCodeBench v2](https://arxiv.org/html/2603.24755v2) · [Coding grader](../follow-up/study-005/e2e/coding-run.cjs)
## Token use cost and speed

| Measure | Collection and interpretation |
| --- | --- |
| Raw tokens | For each run, total uncached input, cache reads, total cache writes and output. Report by model and call role where available. A cache write total already includes both write durations. |
| Dollars | Record the whole-tree CLI estimate and reconcile it with request usage or provider totals when available. Rate each request at its own model and prompt tier. Keep 5-minute and 1-hour writes, cache reads, output and other fees visible. |
| Efficiency | Divide all attempted-run spend or tokens by verified whole goals, and again by verified checkpoints. Count failed attempts in the numerator. Show each denominator. With zero successes, show spend and mark cost per success undefined. |
| Wall time | Measure from initial launch to final stop with a monotonic clock. Also record time to first verified checkpoint, final verified goal and recovery after interruption. Show median and p90, sample counts and the fraction of runs completing by each time budget. |
| Work spent | Count turns, model calls, tool calls, refused commands, repeated tests, compactions, restarts and idle waiting. Track startup, model, tool and verifier time where observable. Report operator minutes and unscripted interventions. |

For the pinned CLI, validate what final stream results include with a short test of two turns, goal evaluation, compaction, restart and an interrupted result. Take the latest valid cumulative ledger per session segment. When a resume includes earlier spend, subtract that baseline before adding new usage. Use request or message IDs to deduplicate per-call logs. Reconcile any child session absent from the parent ledger and record incomplete telemetry as partial, with the available counts. Charge any model work required by the run to that run. Keep offline grading time and cost out of arm totals. [Claude Agent SDK usage](https://code.claude.com/docs/en/agent-sdk/cost-tracking) · [Native goal evaluation](https://code.claude.com/docs/en/goal) · [Study 5 scorer](../follow-up/study-005/e2e/score5.cjs)

Haiku 5.5 charges the higher tier for each request with more than 100,000 total input tokens, counting both cached reads and writes. A whole-session token total with one set of weights cannot price mixed tiers. Use request rates, or label the ledger as an estimate and show coverage. Treat a missing cache-duration split as unknown and report a range if needed. Record first, second and first post-compaction request sizes and cache proportions. Balance cache exposure through the run schedule and record observed reuse. [Haiku 5.5 specification](https://platform.claude.com/docs/en/models/haiku-5-5/overview) · [Anthropic pricing](https://platform.claude.com/docs/en/about-claude/pricing#long-context-pricing) · [Anthropic prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching)

For comparisons of speed, count a failed run at its time limit in the time-to-goal summary. Report raw runtime and successful-run latency as diagnostics. The resulting time-to-goal curve shows how much work each arm finishes by a deadline. [Inspect AI eval logs](https://inspect.aisi.org.uk/eval-logs.html)

## Analysis and decision rules

### What to calculate

For each scenario and arm, average the three binary whole-goal outcomes. Average these scenario scores with equal weight and report the paired harness minus stock difference in percentage points. Report A-only, B-only, both-pass and neither-pass counts for all pairs. Report the share of scenarios passing all three trials, written as pass^3, and the fraction of within-arm repeat pairs whose result changes. Keep checkpoint results and each cohort visible. [τ-bench](https://arxiv.org/abs/2406.12045) · [Liu and Han](https://arxiv.org/html/2610.04433v2)

For confidence intervals, resample scenario IDs with replacement within each cohort, retaining all repeats and matched A/B pairs. Use 10,000 draws with a stored seed. Report the paired 95% interval for completion, capped time to goal, and the ratio of cost per completed goal. Show total usage and cost as well. Multiple attempts on the same fixture share that fixture’s difficulty. Use calibration to estimate variability and check power against the intended decision margin. Increase the number of distinct fixtures before a confirmatory launch if needed. Sixteen scenarios are an initial design, with limited sensitivity to small differences. [NIST randomized block design](https://www.itl.nist.gov/div898/handbook/pri/section3/pri332.htm) · [On Randomness in Agentic Evals](https://arxiv.org/abs/2602.07150v3) · [Liu and Han](https://arxiv.org/html/2610.04433v2)

Classify agent stalls, incorrect work, usage limits and planned recovery failures as trial outcomes. Flag transport outages, failed references and runner faults using a predeclared rubric. Preserve all original receipts. Correct a proven external fault and repeat the matched pair once with a fresh checkout. Publish first-assignment and replacement-inclusive results, with unscorable rows shown. Changes to scoring after a grader fault apply to both arms. [Inspect AI eval logs](https://inspect.aisi.org.uk/eval-logs.html) · [OpenAI coding eval audit](https://openai.com/index/separating-signal-from-noise-coding-evaluations/)

### Proposed thresholds to freeze before scoring

| Decision test | Proposed threshold |
| --- | --- |
| Readiness to interpret | Negative controls behave as specified. Queue invariants pass. All scored pairs have valid verifiers. Each arm has at least 95% complete cost and time records for an efficiency claim. Show sensitivity to missing data. |
| Quality floor | The lower 95% bound of the paired completion change is above −5 percentage points. The harness has zero observed critical rule violations. Flag losses of 5 points in audit or format compliance, or 0.25 on any 0–2 writing scale. Inspect flagged cohorts before deciding. |
| Practical gain | Require the paired interval for the chosen gain to exclude no change. The targets are at least 10 percentage points more whole goals, 15% lower dollars per completed goal, or 15% lower average capped time to goal. For an efficiency claim, the other efficiency measure may worsen by up to 10%. |

Set these margins with the study owner before confirmatory scoring. Publish the observed cost and time for every quality gain. Select the primary benefit to test before scoring and treat the other estimates as secondary. A degenerate bootstrap, unmeasurable denominator, or interval spanning meaningful gains and harms leaves the decision inconclusive.

## Runner changes and evidence to retain

### Reuse the existing tools

| Existing component | Change for this benchmark |
| --- | --- |
| Study 2 runner and isolation checks | Use its clean checkout, receipts and blind audit as templates. Qualify A and B’s effective settings on the fixed CLI. |
| Study 4 streaming runner | Generate the two setup profiles from one fixture. Drive owner messages, process stops and cutoff from shared events. Export snapshots and logs. |
| Study 5 scoring, composition and packets | Keep independent numeric and commit checks and request analysis. Replace harness-dependent completion and packet boundaries. Freeze one grading toolchain and make incomplete packets fail coverage checks. |
| Harness Node tests and CI | Add the reference state model, seeded operations and crash matrix. Keep fast checks per change and move expensive model trials to scheduled or release comparison runs. |

Retain the runner and fixture file hashes, release notes and command arguments used. Store every attempt’s transcript or safe event extract, snapshots or patch, oracle outputs, scorecard and owner event receipts. Keep the arm key and hidden labels outside blind packets. Export machine-readable rows by run and checkpoint alongside the report.

### Minimum manifest and result fields

A fixture manifest names its ID and cohort, seed revision, common brief hash, expected outputs, acceptance and regression tests, evidence locations, permitted file scope, active instruction order, owner events and restart script, deadline and cost cap. Each outcome has an ID and maps to all assertions required for credit.

A run receipt names its fixture, repeat, assigned arm, order and seed, model and CLI, harness hash, host and configured limits. It records status and reason, timestamps, checkpoint commit or snapshot ID, assertion results, evidence links, per-model usage, telemetry coverage and artifact IDs for blind review. Score exports keep an explicit status and reason for missing or inapplicable observations.

### Preflight sequence

1. Freeze the two profiles. Launch a tiny goal in each and verify the resolved model, native goal evaluator, effective hooks and allowed tool set.
2. Run every grader on valid and broken fixtures. Test that missing logs, failed references and empty judge results produce errors or explicit unscorable states.
3. Regrade the Study 4 archive and dry-run the Study 5 collector against saved traces. Reconcile restarts and usage, then run the four calibration pairs. Freeze the protocol before confirmatory work.
4. Execute the balanced schedule and review anonymized artifacts. Lock the grade and coverage tables before decoding the arms. Archive the run list, individual results, paired effects and decision.

The Node runner is the shortest route for the Windows queue. Harbor’s task and verifier contract is a portable option for future cross-host execution. [Harness CI](../.github/workflows/harness.yml) · [Study 2](../follow-up/study-002/README.md) · [Study 5](../follow-up/study-005/README.md) · [Harbor verifier](https://docs.harborframework.com/tasks/separate-verifier)
