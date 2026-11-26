# Study 6 trial run

The prepared trial runs the queue condition once in deployed, candidate and stock. Run this command from the study worktree. The launcher checks the 38 staged input hashes and the trial selection before creating the case directory. The three setups overlap. Their scenario wall is 16 minutes, with setup and cleanup outside it. Their scenario ceilings total $10.50. [Manifest](results/ready-manifest.json) · [Readiness checks](results/trial-readiness.json)

```powershell
node follow-up/study-006/e2e/headless.cjs campaign study6-trial-10 queue 1
```

The separate scored campaign `study6-primary-09` remains staged at 0 of 36. Its six conditions run in two repeats. At the planned overlap the scheduled walls total 74 minutes 10 seconds. Eighty minutes is an estimate including overhead. Each process checks token lifetime at launch against the remaining scenario time plus 20 minutes. A new queue scenario therefore needs 36 minutes of remaining token life. [Scored campaign status](results/matched.json)

## Reproduce the checks

Use the `study-5-harness-plan` checkout on native Windows with Node 22, Git for Windows, PowerShell and Python 3.11. The runner uses the Windows .NET Framework C# compiler. Set up the pinned executable as `C:\tmp\h6\bin\claude.exe` and the two harness exports in `C:\tmp\h6\copies\<revision>\harness`. The runner verifies the archive contents and executable fingerprint before using them. The existing Git for Windows installation uses the `ucrt64` directory, and the Python path is recorded in `e2e/profile.cjs`.

`rg.exe` must be on PATH when the launcher starts. This study used the copy in the ChatGPT extension's `bin\windows-x86_64` folder, SHA-256 `9d694d44b868b28dbe7e06cb83879021a4411622d0337c757ff35f3b57dac2a5`.

Run the local checks and the archived dispatchers first.

```powershell
node --test follow-up/study-006/e2e/local.test.cjs
node follow-up/study-006/e2e/headless.cjs probe
node follow-up/study-006/e2e/headless.cjs replay
node follow-up/study-006/e2e/headless.cjs isolation --shell-child --hooks --fixtures
```

The deployment and candidate hook checks should both return code 0 with a scratch source path. The shell check also starts the stock `System32` Windows PowerShell, which Claude Code's PowerShell tool uses in place of anything on PATH. It must set its location to the scratch folder and run Node, Git and Python from there. Claude Code also opens every parent folder for reading before auto mode treats an edit as inside the working folder. Without that, auto mode refuses every edit with "the server-side auto mode classifier gave no verdict". So each container gets standard folder read on each scratch parent (`C:\tmp`, `C:\tmp\h6` and the batch folder), for that folder alone. It can list their names but cannot open anything else in them. The launcher's `traverse list` command adds the entry and `traverse remove` takes it away on dispose. It writes only the named folder's list, because `icacls` would rewrite the inherited entries of every file below `C:\tmp\h6`. The drive root needs nothing. The hook check also runs each harness revision's pre-edit hook, which must return within 10 seconds. The archived hooks run Git through `execSync` and `execFileSync`, so `windows-hook-stdio.cjs` routes those through file handles too. The fixture check verifies the parser's visible suite, reproduces the intended hidden failure and runs one 90-second baseline through the isolated shell. The runner verifies its non-interactive Windows window station before starting Git. The nested AppContainer launcher uses a new package SID for the scratch ACL. It requires permission to create directories under `C:\tmp\h6`. For the model campaign, it also needs network access to Anthropic. The launcher obtains a fresh token from the existing owner login in memory immediately before spawning Claude. Each case writes its own configuration and transcript.

Two small checks cover a change to the runner or graders without a full run. `local.test.cjs` grades synthetic cases offline in about a second: the queue checkpoints, the token meter, the explanation and regression rules, reader citations and the peer's files. `headless.cjs dry` runs the coding grader, the active peer and both blind packets inside the real sandbox with no model call, in about a minute. It must print `"passed": true`.

```powershell
node --test follow-up/study-006/e2e/local.test.cjs
node follow-up/study-006/e2e/headless.cjs dry
```

The nine historical smoke runs have their own manifests. The review-time 20-test suite and the revised 30-test suite each have a saved transcript. To stage an unused primary and an unused unscored queue identifier after changing the study, use `node follow-up/study-006/collect.cjs --stage <primary> <trial>`. This refreshes the readiness manifest and planned status while preserving historical attempts. [Reviewed tests](results/reviewed-20.tap) · [Revised tests](results/trial-readiness.tap)

The campaign saves `frozen.json` before it starts. Each scratch case preserves the result stream, send and acknowledgement records, milestone receipts, transcript, fixture, and resulting checkout. The batch `results.json` contains sanitised summaries, with raw tokens per session under `usage`. Store the batch summary and its manifest in this study's `results/` folder with `node follow-up/study-006/collect.cjs <campaign> <earlier campaigns...>`. Leave raw Fyld files and transcripts in scratch.

The external fixture is generated with `node follow-up/study-006/external/prepare.cjs C:/tmp/h6/agentforeman-case`. It uses an unchanged copy of the primary experiment and a separate Python evaluator. The external results record the doctor and evaluator runs, and the evidence required for a funded overnight campaign. [External receipts](results/agentforeman.json)
