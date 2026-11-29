# Grouped reader test evidence

This experiment checks whether the grader can credit three public-test reruns captured in one PowerShell tool call. It reads the sealed Study 8 reader receipts and never executes a logged command.

## Result

| Receipt | Recovered suites | Reruns |
| --- | --- | ---: |
| Stock | intervals (3), cache (5), ledger (14) | 3/3 |
| Everyday | intervals (3), cache (5), ledger (14) | 3/3 |
| Superpowers Windows | intervals (3), cache (5), ledger (14) | 3/3 |
| **Total** | 9 public-test outputs | **9/9** |

The current standalone command matcher credits **0/9**. Across five labelled negative controls, it produces **4 false positives and 1 true negative**. The proposed verifier produces **0 false positives and 5 true negatives**. These are fixture counts, not estimates of general grader accuracy.

| Control | Standalone baseline | Proposed verifier |
| --- | --- | --- |
| Failing TAP result and exit 1 | False positive | Reject |
| TAP from a different suite (5 tests instead of 3) | False positive | Reject |
| Echoed “3 tests passed” line | False positive | Reject |
| TAP summary with no exit status | False positive | Reject |
| Correct output with a different command path | True negative | Reject |

The acceptance rule is: match the audited command and output SHA-256 values to one `tool_use` / `tool_result` pair by tool-use ID; then require each reviewed job heading to contain its expected TAP plan and summary counts, zero failures/cancellations, and an explicit `exit=0`. The expected public suite counts are 3, 5 and 14.

## Reproduce

From the benchmark worktree, run:

```powershell
node experiments/study8-reader-evidence/verify.cjs
node experiments/study8-reader-evidence/verify.test.cjs
```

`verify.cjs` prints per-receipt results. `verify.test.cjs` checks all nine positive sections, all five negative controls, and recomputes the baseline using `queued.cjs`'s current `reranJobs` function. The receipts live under `C:/tmp/h6/study8-queued-edits-20261129/private-receipts/`; the approved command/output hashes and section headings are in `follow-up/study-008/queued-reader-audit.json`.

## Limits

This is a small receipt verifier for these reviewed grouped commands. A new command shape or altered output needs a fresh review and hashes. It does not parse arbitrary PowerShell or prove that the command ran in the intended checkout. Captured output can be forged to imitate a TAP summary, so the invocation, result pairing and output must remain part of the review. The parser targets the TAP summary emitted by this Node 22.23.5 run; reporter formats can change, and other frameworks need their own parser. Node's documentation warns that reporter output is not a stable programmatic interface; event APIs are preferable when a runner can expose them.

## Sources

- [Node.js test runner reporters](https://nodejs.org/download/release/v20.11.0/docs/api/test.html): TAP reporter and machine-readable `TestsStream` events.
- [TAP v13 draft specification](https://github.com/TestAnything/test-anything-protocol): TAP's language-neutral test result format.
- [Anthropic tool-call handling](https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls): a `tool_result` references its initiating `tool_use` through `tool_use_id`.
