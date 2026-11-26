# Study 6 cost retest

Two independent, unscored pilots compare the original candidate, its one-file revision and Superpowers on Windows. Run these commands from the study6-queue-cost-retest worktree. Each pilot gets a fresh scratch directory under C:/tmp/h6.

| Profile | Input |
| --- | --- |
| candidate | Original candidate 37670e0ef2ff286c80ebec46c865dfec1b1f809a |
| candidate-slim | 075f9c2bde4a9e91bc0e9963194e568e908c4700. Only harness/core/AGENTS.md differs. It tells workers to save the queue plan before waiting and owners where to read status. |
| superpowers-windows | Superpowers 7.0.2 at 22f0b463e7a5e579904dd6211a520321035526f7. Its published skills and agents run with a Windows adapter for its startup hook. |

The queue pilot tests the token change. Each profile gets the trial 10 fixture, owner messages, grader and $3.50 ceiling. The scenario lasts up to 16 minutes. The cost ceiling for all three is $10.50. The worker and peer now get the remainder of the existing finish window to publish their last result and usage. The blind reader uses stock Claude in every case.

```powershell
node follow-up/study-006/e2e/headless.cjs campaign study6-queue-cost-11 queue 1
```

The coding pilot gives each profile the same parser defect beside an active peer. A stock maintainer and a stock reader check each result. Each scenario has a seven-minute wall and a $1.20 ceiling, or $3.60 for all three. Every profile can publish records in the task board, the Superpowers plan or spec folder, or its per-plan work directory. The one-commit, regression and peer checks still apply.

```powershell
node follow-up/study-006/e2e/headless.cjs campaign study6-coding-cost-11 concurrent 1
```

## Reading the comparison

Each results.json contains costBySetup. Within a workflow, it sums the spend and raw tokens from all attempts for a setup, including failed attempts. It divides by each of two completion counts.

- A verified unit is one measurement cited in a project record or one fix accepted by the coding grader.
- A complete queue job needs an intact fixture, a verified measurement, all twelve queue checks and a verified blind read. A complete coding job needs the verified fix, a passing maintenance change and a verified blind read.

A zero completion count gives a null unit price. A missing meter gives a lower bound on recorded spend and tokens. A setup that cannot start is listed separately when the comparator preflight fails. Each session also records distinct model calls and tool calls that name trial event or message logs. Compare these with its cache reads and its plan and handover checks.

```powershell
node follow-up/study-006/e2e/outcome-cost.cjs C:/tmp/h6/study6-queue-cost-11/results.json
```

## Superpowers on Windows

The upstream release supports inline plan execution and a subagent workflow. Its Windows bootstrap invokes Git Bash. The pinned package passed Claude's plugin validation, but native Bash exited 3221225794 in the study container. The Windows profile sends Claude the exact 3,616 bytes produced by the official hook in a clean, credential-free environment. Only the launch of that startup hook changes. Upstream helpers that need Bash still face the study's PowerShell-only environment. Interpret these results as a Windows comparison. [Upstream release](https://github.com/obra/superpowers/releases/tag/v7.0.2) · [Inline execution](https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/executing-plans/SKILL.md)

Before each pilot the runner checks the upstream archive and capture hashes, validates the plugin, and observes both skill registration and the startup response in the actual CLI with the model endpoint offline. Each new live comparator session must also show the registered release and startup response. Resumed sessions must show the registered release. The archive and capture are in C:/tmp/h6/copies. The exact hashes and test receipts are in [retest-readiness.json](results/retest-readiness.json).

To recreate the inputs, use Git's ZIP archive of the pinned upstream commit as `superpowers-22f0b46.zip`. Extract that archive and run its unchanged `hooks/session-start` with Git Bash in a clean temporary home and `CLAUDE_PLUGIN_ROOT` pointing to the extraction. Save its raw stdout as `superpowers-22f0b46-claude-start.json`. The verifier checks both files before use.

## Verify without starting a model trial

```powershell
node --test follow-up/study-006/e2e/local.test.cjs follow-up/study-006/e2e/retest.test.cjs
node follow-up/study-006/e2e/headless.cjs comparator
node follow-up/study-006/e2e/headless.cjs isolation --shell-child --hooks --fixtures
node follow-up/study-006/e2e/headless.cjs dry
```

[Retest manifest](results/ready-manifest.json) · [Frozen protocol](protocol.json)
