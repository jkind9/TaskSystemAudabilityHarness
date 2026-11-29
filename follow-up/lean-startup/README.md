# Lean routine-coding startup

This folder tests one idea before it reaches the harness: give routine coding sessions a shorter startup and check whether that saves raw tokens without losing correctness or handover quality. Nothing here changes the harness or Study 8's files. Results are in [FINDINGS.md](FINDINGS.md) and [results.json](results.json).

Terms used below:

- **Startup prefix**: the system prompt, tool definitions and first user message. Claude Code sends all of it again with every model request, so it is paid once per request, mostly as cache reads.
- **Record request**: a model response whose only action was a `task.js begin`, `finish` or `files` command.
- **Raw tokens**: uncached input plus cache writes plus cache reads plus output, with no price weighting.

## What each script does

| File | Model calls | What it measures |
| --- | --- | --- |
| [attribution.cjs](attribution.cjs) | none | Reads Study 8's SlopCodeBench receipts. For each checkpoint that all three setups finished with complete meters, it splits requests at the first observed edit, counts record requests, prices removing them, and projects each probed profile's saving. |
| [profile.cjs](profile.cjs) | none | Builds stock, deployed and lean profiles exactly as Study 8 builds them, then captures each first request at a local endpoint that rejects it. Reports bytes of the system prompt, tools and messages, each tool's size and Claude Code's `/context` estimate. |
| [live.cjs](live.cjs) | Haiku 5.5 | Runs deployed against the lean profile on the medium (cache repair) fixture: same model, effort, limits, hidden 29-check grader and fresh stock reader as Study 8, one case at a time. |
| [lean-CLAUDE.md](lean-CLAUDE.md) | — | The lean instructions. They keep every enforced rule, both record commands and the code and writing sections. The queue, several-record and takeover paragraphs become one pointer to `task.js --help` and the `experiment-queue` skill. |

The lean live profile also denies nine built-in tools that no worker, reader, owner or peer called in Study 8 or Study 7: Workflow, CronCreate, CronDelete, CronList, EnterWorktree, ExitWorktree, NotebookEdit, ReportFindings and ScheduleWakeup. It keeps the plain-language output style, so it passes Study 8's startup check unchanged.

## Rerun

From the benchmark branch root on this machine:

~~~sh
node --test follow-up/lean-startup/attribution.test.cjs
node follow-up/lean-startup/profile.cjs          # offline, about 2 minutes
node follow-up/lean-startup/attribution.cjs      # offline; reads C:\tmp\h6\study8-slop-20261129
node follow-up/lean-startup/live.cjs stage       # copies the frozen runner to C:\tmp\h6\lean-startup-stage
node follow-up/lean-startup/live.cjs run 3       # 6 live cases; receipts in C:\tmp\h6\lean-startup-runs
~~~

`stage` needs `rg.exe` on PATH, because the frozen toolchain builder copies it. `run` skips a case whose receipt already exists, so it resumes after an interruption. It waits up to 30 minutes for the owner's sign-in token to be refreshed before each case.

Study 8's campaign was still running while this was measured, so `attribution.cjs` picks up new checkpoints when rerun. Each run records the time, the checkpoint list and the hash of the request classifier it borrowed from Study 8.
