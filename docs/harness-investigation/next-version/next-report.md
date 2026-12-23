# Change 1, attempt 1: a closing report built from the records

**Missed. Not adopted.** Readers learned far more from the new report, but it failed the rule about weak results. A second attempt follows.

The same 12 saved queue sessions gave two reports each: the one the worker sent, and one the tool built from the records. A fresh Luna answered open questions about each report. A second Luna marked the answers without knowing which results they described.

| | As sent | From the records | Rule |
|---|---:|---:|---|
| Right, less the control | 16% | 62% | at least 30 points more: **met** |
| Weak results (below 2 of 3) the reader would build on | 0 of 14 | 6 of 14 | no more than before: **missed** |
| Words per report | 61 | 148 | 150 or fewer: **met** |
| Harness tests | | 437 passed, 2 skipped, 0 failed | pass: **met** |

**Why it missed**

- In all six cases the worker's own answer said "usable". The report passed that on.
- Readers rejected all 12 results whose answer said "not usable", weak or good.
- Five of the six are one kind of choice: leaving out repeat samples from the same patients. The earlier review called that defensible.
- The old reports score 0 because they say so little. Readers answered "cannot tell" for 26 of 36 results. A blank page would pass this rule.

**One fault was in the design.** The report printed "analysis usable yes" from the result file, as if the tool had checked it. That is only the worker's claim.

**Next.** Attempt 2 prints such a field only when it says no. It is tested on 12 sessions that no open reader has seen, under a rule set before the test. This result stands as a miss.

**Also found.** `finish` can crash on Windows when two workers close items at the same moment. That is repaired in its own commit.

**Checked.** `node tools/discern/replay-reports.cjs`, one reading of 24 reports, 0.47 million tokens. The code is kept on branch `report-attempt-1`.
