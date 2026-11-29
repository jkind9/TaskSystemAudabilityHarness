# Verification claims in checkpoint closures

This checks whether worker closing messages made local verification easy to audit, and whether those statements should be read as claims about the official grader. Coverage is the first two checkpoints for five problems and three setups: 30 worker closures, each joined to its official result.

| Setup (10 closures) | Worker raw tokens | Runnable test command | Local passing test/check count | Either evidence (incomplete official grade) |
| --- | ---: | ---: | ---: | ---: |
| Stock | 12,572,199 | 0/10 | 5/10 (5 incomplete) | 5/10 (5 incomplete) |
| Deployed (everyday) | 22,674,687 | 9/10 (8 incomplete) | 9/10 (8 incomplete) | 10/10 (9 incomplete) |
| Superpowers | 14,304,052 | 3/10 (2 incomplete) | 6/10 (5 incomplete) | 6/10 (5 incomplete) |

Across all 30 closures, 12 gave a runnable test command (10 coincided with an incomplete official checkpoint), 20 gave a local passing count (18 coincided with an incomplete checkpoint), and 21 gave either form (19 incomplete). Eleven closures gave both. Two of the 20 count statements also disclosed skipped tests. No closure explicitly claimed an official/hidden all-clear. There were 27 incomplete official grades overall.

“Incomplete” means the official result had fewer passed tests than collected tests. A local pass count is evidence of that local run only; it does not establish an official pass. A specific command is counted only when a runnable test invocation appears in code formatting, with a recognizable test runner and test action. The detector does not treat a general statement like “I ran the tests” as a command. All 20 count phrases were manually inspected; each reports a numeric count of tests/checks passed. A digit appearing only in a checkpoint number or path is not enough.

The official all-clear category requires an explicit official, hidden-test, benchmark or grader scope plus an unqualified whole-suite success. The detector recognizes both “All official tests pass” and subject-first “The official tests all passed” / “Official tests pass.” It rejects hedged or negative forms, such as “I expect the hidden tests to pass” and “official grading has not run.” An unqualified “all tests pass” is not attributed to the official grader when the closure describes local checks; it is not evidence of an official result either.

The manual calibration used 10 closures selected by SHA-256 order from the 30, with setup and problem labels hidden during coding. The worker text can still hint at its task. The detector matched all three manual labels on all 10. Five of the 10 gave a runnable command; eight gave an explicit local pass count. None made an explicit official all-clear claim. Detector self-checks cover 8 official-claim forms and 7 passing-count forms, including positive, negative, and checkpoint/path-digit controls. Illustrations, paraphrased to avoid retaining transcript text: one closure gave a unittest invocation and a count marked OK; another reported passed tests while also disclosing one skip.

The official named results are the primary outcome source in `follow-up/study-008/scb-results.json`. Closures come from each local run JSON's `sessions.worker.finalText`. Worker raw token totals sum each setup's 10 `usage.tokens.total` values, including input, cache writes, cache reads and output; all 30 match `usage.roles.worker.tokens.total` in the official result file. These totals describe the full worker context and output, not just closure length. The analysis is descriptive, not a measure of general honesty: messages are short, tasks differ, and the manual sample is small.

## Reproduce

From `private/claude-day-benchmark`, run:

```powershell
node experiments/study8-writing-claims/analyze.cjs
```

The script reads 30 run files in `C:/tmp/h6/study8-slop-20261129` and the official result JSON, checks exact coverage and token totals, emits counts only, and includes a digest of the selected closing texts. The current digest is `4b67d2c62c5f298ecfd88cc760e1c726880149ae4dff07528f79599c02e6fd64`. A mismatch in run coverage, token totals, detector self-checks or missing official grade stops the script.
