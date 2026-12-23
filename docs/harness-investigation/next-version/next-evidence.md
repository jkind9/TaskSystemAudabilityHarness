# Change 2: evidence lines written by the tool

**Passed. Adopted.** Each closed item now shows what proves it, without relying on the worker's wording. No model was used.

- **Who ran the check.** "tool-checked" means `finish --run` ran it and kept the command, exit code, output and input hashes. "self-checked" means the worker says it ran.
- **Is it still the same file?** The report and the session page compare the result file with the hash taken at closing. If it differs they say "CHANGED AFTER CLOSING". If it is gone they say "FILE MISSING". If a later item rewrote it, they name that item.
- **Is it committed?** The commit shown must hold the exact file the record describes. An older commit of the same file no longer counts.
- **Tool caches are left out of the file list:** Python and pytest caches, and a PowerShell cache file that appeared in 43 saved file lists.

| Replayed on the 85 single-task records of `night-final` | Result | Rule |
|---|---:|---|
| Results changed after closing that it finds | 10 of 10 | all: **met** |
| False alarms on the other 75 | 0 | none: **met** |
| Planted: a changed file | 75 of 75 | all: **met** |
| Planted: a tool check whose receipt is missing | 75 of 75 | all: **met** |
| Planted: a commit that does not hold the result | 75 of 75 | all: **met** |
| Words added per honest item | 1 | only the label: **met** |
| Harness tests | 443 passed, 2 skipped, 0 failed | pass: **met** |

It also found one real result that was never committed.

**Limits**

- The tool cannot tell whether a self-reported check ran. It says only that the worker reported it.
- The recheck happens when the report or page is written. A file changed after that shows up the next time the page is written.
- The label takes the replayed reports from 149 to 152 words on average. The 150-word rule belonged to change 1.

**Checked.** `node tools/discern/replay-evidence.cjs private/candidate-overnight/harness private/discern/campaigns/night-final`.
