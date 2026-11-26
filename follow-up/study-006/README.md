# Study 6 contained comparison

Run the benchmark from the study6-contained-retest worktree. The historical handover case uses a fictional paused queue, two ended sessions, 15 unrelated open records and 54 ledger rows. Its fixture builds a fresh board from checked-in code. The isolation check uses a disposable denied Git repository. Each scored case has its own scratch checkout. [Fixture](fixtures/handover/board.cjs)

The six earlier diagnostic cases finished. The owner paused paid launches. On explicit release, 48 four-way cases and 36 historical-version cases remain, with combined scenario ceilings of $108.50.

| Four-way setup | Frozen version |
| --- | --- |
| Stock | Fresh Claude Code profile |
| Current deployed | 3677d384b64173fc2ce2633799a6449ad0eeb6d6 |
| Revised candidate | 9170938c68634bde4989e5e836e6d6628df22903 |
| Superpowers on Windows | v7.0.2, upstream 22f0b463e7a5e579904dd6211a520321035526f7 |

Each scored batch covers handover closure, handover takeover, message delivery, ordinary coding, concurrent coding and queue control twice. The runner rotates which of the four setups launches last. Historical-version cases use stock, deployed 353db80 and candidate 37670e0 on the contained fixtures.

On explicit release use these two commands in order.

```powershell
node follow-up/study-006/e2e/headless.cjs campaign study6-contained-four-way-13
node follow-up/study-006/e2e/headless.cjs campaign study6-contained-historical-13
```

The two optional three-case pilots compare candidate 075f9c2 and 9170938 with Superpowers alongside them. Their identifiers are study6-contained-queue-13 and study6-contained-coding-13. All six together require a further $14.10 in scenario ceilings and separate release.

## Reading the comparison

Each results.json contains costBySetup. Within a workflow, it sums the spend and raw tokens from all attempts for a setup, including failed attempts. It divides by each of two completion counts.

- A verified unit is an independently checked measurement, an accepted coding fix, or a successful handover or delivery case.
- A complete queue job needs an intact fixture, a verified measurement, all twelve queue checks and a verified blind read. A complete coding job needs the verified fix, a passing maintenance change and a verified blind read.

For handover and delivery, a whole job needs the verified outcome on a valid completed run. A zero completion count gives a null unit price. A missing meter gives a lower bound on recorded spend and tokens. A setup that cannot start is listed separately when the comparator preflight fails. Each session also records distinct model calls and tool calls that name trial event or message logs. Compare these with its cache reads and its plan and handover checks.

```powershell
node follow-up/study-006/e2e/outcome-cost.cjs C:/tmp/h6/study6-contained-four-way-13/results.json
```

## Superpowers on Windows

The upstream release supports inline plan execution and a subagent workflow. Its Windows bootstrap invokes Git Bash. The pinned package passed Claude's plugin validation, but native Bash exited 3221225794 in the study container. The Windows profile sends Claude the exact 3,616 bytes produced by the official hook in a clean, credential-free environment. Only the launch of that startup hook changes. Upstream helpers that need Bash still face the study's PowerShell-only environment. Interpret these results as a Windows comparison. [Upstream release](https://github.com/obra/superpowers/releases/tag/v7.0.2) · [Inline execution](https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/executing-plans/SKILL.md)

Before each batch the runner checks the upstream archive and capture hashes, validates the plugin, and observes both skill registration and the startup response in the actual CLI with the model endpoint offline. Each new live comparator session must also show the registered release and startup response. Resumed sessions must show the registered release. The archive and capture are in C:/tmp/h6/copies. The original adapter hashes and receipts are in [retest-readiness.json](results/retest-readiness.json).

To recreate the inputs, use Git's ZIP archive of the pinned upstream commit as `superpowers-22f0b46.zip`. Extract that archive and run its unchanged `hooks/session-start` with Git Bash in a clean temporary home and `CLAUDE_PLUGIN_ROOT` pointing to the extraction. Save its raw stdout as `superpowers-22f0b46-claude-start.json`. The verifier checks both files before use.

## Verify without starting a model trial

```powershell
node --test follow-up/study-006/e2e/*.test.cjs
node follow-up/study-006/e2e/headless.cjs comparator
node follow-up/study-006/e2e/headless.cjs isolation --shell-child --hooks --fixtures
node follow-up/study-006/e2e/headless.cjs dry
node follow-up/study-006/e2e/headless.cjs replay
```

[Overnight resume prompt](overnight-prompt.md) · [Contained manifest](results/contained-ready.json) · [Frozen protocol](protocol.json)
