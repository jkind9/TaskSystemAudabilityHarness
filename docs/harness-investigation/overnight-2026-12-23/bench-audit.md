# Scoring auditability from saved runs

**Passed.** `tools/discern/audit.cjs` reads the saved records of a queue campaign and checks them against what the worker really did.

**It catches planted faults.** On copies of one real session it flagged all four: a result file changed after closing, a check that never ran, a wrong number in a summary, and wrong work closed as measured. The untouched copy raised none of the first three. Eight tests cover the same faults.

**Correction, made straight after this item closed.** The first try at the wrong number changed a digit outside the summary, so nothing was flagged, and this page wrongly said it was. Planted in the summary itself, the wrong number is caught. Across all 25 traceable numbers in the saved summaries, changing each by about 7% was caught 22 times. The other three matched some other number in the file by chance, so this measure misses roughly one wrong number in eight. The first version blamed one item for a later item's edits. Reading the logs by hand found that, and it is fixed and tested.

**It is steady.** Our build's false successes were 3 of 9 in both saved passes.

## Baseline, from the 22 December queue run

| | Plain Luna | Superpowers | Fixed dev `167ecf8` |
|---|---:|---:|---:|
| Scored below 2 with no warning that the analysis is unusable | 4 of 18 | 2 of 18 | 4 of 18 |
| Closed as adopted or measured but scored below 2 | no record | no record | 6 of 18 |
| Recorded file is the final file | no record | no record | 18 of 18 |
| Named check really ran, after the last change | no record | no record | 15 of 18 |
| Named check shows more than valid JSON | no record | no record | **0 of 18** |
| Summary numbers found in the result file | no record | no record | 96% |
| Commands per item | 9.2 | 9.2 | 10.8 |
| Board commands per item | 0 | 0 | 3.9 |

**What this says.** Our records are honest about files and numbers. They do not show that the answer was checked. No record names a check of the result itself that the script could match to a command. The queue's own steps ask only for a valid-JSON check, for every set-up, so part of this comes from the test and part from `finish` accepting it.

**Limits.** A check described only in words, with no command, counts as not found (one case, read by hand). Scores below 2 follow the benchmark's grader, which misread at least one answer.
