# Candidate 5: a receipt for comparisons

**Passed its tests.** Commit `5550a67` in the candidate copy. It has not been used on a real comparison.

An item added with `--compares <first>,<second>` closes with a small file the run writes, naming each side's inputs, settings, dropped cases, command and exit code.

| Case | What `finish` does |
|---|---|
| The sides differ in a way nobody declared | Lists each difference and refuses `adopted`. The item can still close as `measured`, with the difference recorded as an open question. |
| The same data under two names | Not a difference: inputs are compared by content |
| A headline number is said to come from a field | Checks that the result file's field holds it, and refuses if not |
| A decimal number in the summary has no field named | Warns, never blocks |
| Git ignores the result file | Refuses, unless the kept-data list holds the file's hash |
| The file is missing | Refuses and prints the form to fill in |
| An ordinary item | Nothing: no extra command and no extra output |

**Checked.** Seven new tests cover a changed input, a changed setting, a dropped case and an ignored file. Full suite: 441 tests, 0 failures, 2 skipped as before.

**Limit.** The run writes the file, so `finish` can hash the inputs but cannot prove the settings were the ones used. The benchmark has no task that compares two runs, so tonight's live runs say nothing about this step. Real use has to show whether it earns its place.
