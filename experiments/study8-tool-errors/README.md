# Study 8 tool-error audit

This read-only audit covers checkpoints 1 and 2 for each of the five official problems: 10 matched changes and 30 worker transcripts (three setups per change). It reads saved events and per-case scores only. It never executes participant commands. The output includes setup/case counts and reason labels, not command strings or result text.

## Findings

There were **172 `tool_result.is_error` events**. Direct event counts match the saved `telemetry.failedTools` for all 30 cases.

| Setup | Events |
| --- | ---: |
| Stock | 47 |
| Deployed (`everyday`) | 71 |
| Superpowers Windows | 54 |

| Tool | Events |
| --- | ---: |
| PowerShell | 163 |
| Write | 6 |
| Edit | 2 |
| Read | 1 |

The conservative reason classifier found 27 distinct PowerShell filesystem errors, 8 failed test invocations later followed by a passing invocation with the same normalized test command, 20 test-runner failures without a matching later pass, and 117 unclassified events. A filesystem result is counted once even if its output contains several PowerShell error records.

| Reason | Events |
| --- | ---: |
| PowerShell access denied | 17 |
| PowerShell path not found | 10 |
| Failed test later passed | 8 |
| Test failed; intent or recovery unclear | 20 |
| Unclassified | 117 |

The most concentrated case was `file_backup-2-everyday` with 23 errors; 21 remain unclassified and 2 are explicit PowerShell access-denied results. That case is a useful target for a later, privacy-reviewed trace inspection. This audit alone cannot say whether those denied operations were mistakes or deliberate permission probes.

## Directly observable follow-up

The harness telemetry increments `failedTools` from the tool-result error flag. That is useful as an execution signal, but it does not explain whether a failed test was a planned red phase, an unresolved regression, or a shell/file operation failure. Eight results show a recognizable failing test invocation followed later by a passing invocation of the same test command. Report a separate “failed test later passed” count beside the existing tool-error count; retain the original count.

The synthetic check demonstrates that distinction with three fabricated records: a test failure followed by a passing retry, an explicit PowerShell path error, and an unclassified tool error. It reads no real transcript text. No negative probe was confidently identified as intentional: these records do not carry an expected-error annotation, so `is_error` alone cannot establish intent.

## Method and limits

The audit pairs each result to its `tool_use` by `tool_use_id`, then compares failed-tool totals with the saved per-case telemetry. It labels only two patterns confidently: explicit PowerShell filesystem error IDs and a test failure followed by a passing matching test invocation. A changed command spelling, runner flag, working directory, or output style can hide a recovery; such cases stay unclassified. The 20 unresolved test failures may be deliberate probes, unfinished fixes or ordinary failures. They are not treated as confirmed intentional tests.

The aggregate is limited to 10 matched changes. It does not estimate other checkpoints or setups. The source classifier matches observed error forms and is not a general PowerShell parser.

## Reproduce

From the benchmark worktree:

```powershell
node experiments/study8-tool-errors/audit.cjs
node experiments/study8-tool-errors/audit.test.cjs
```

The audit defaults to `C:/tmp/h6/study8-slop-20261129`. Pass another root directory as the first argument when replaying the same receipt layout.

## Sources

- [Claude tool-call handling](https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls): tool results pair to call IDs; `is_error` marks failed or invalid tool calls.
- [PowerShell automatic variables](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_automatic_variables?view=powershell-5.1): `$LASTEXITCODE` records the last native program's exit code.
- [PowerShell error handling](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_error_handling?view=powershell-7.6): native commands report nonzero exit codes through PowerShell's error handling settings.
