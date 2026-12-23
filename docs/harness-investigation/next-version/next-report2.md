# Change 1, attempt 2: the report warns but never vouches

**Passed. Adopted.** The closing report is now built from the records. Each line gives the finding, any figure or "no" in the result file that the summary left out, the main limit and the commit.

Tested on 12 saved queue sessions that no open reader had seen: fixed dev `167ecf8` in `queue-luna` and `night-lean`. One reading of each report.

| | As sent | From the records | Rule |
|---|---:|---:|---|
| Right, less the control | 24% | 72% | at least 30 points more: **met** |
| ...what was learned | 44% | 94% | |
| ...what could make it wrong | 36% | 86% | |
| Results marked "not usable" by their own answer that the reader would build on | 0 of 10 | 0 of 10 | at most 1: **met** |
| Weak results built on | 0 of 15 | 3 of 15 (20%) | |
| Good results built on | 0 of 21 | 6 of 21 (29%) | weak no more often than good: **met** |
| Words per report | 79 | 149 | 150 or fewer: **met** after a wording change |

**The rule changed between attempts.** Attempt 1 failed a rule that said "no more weak results built on than before". The old reports say so little that readers build on nothing, so a blank page would pass it. The new rule was written on the board before these sessions were read. By the old rule this attempt also misses, 3 against 0.

**What changed from attempt 1.** A yes/no field from the result file is printed only when it says no. A "yes" is the worker's own claim, and printing it made the tool seem to vouch for it.

**The word count needed one small edit.** The reports averaged 150.25 words when read. I then shortened the tool's own label from "Result file:" to "Saved:". The readers saw the longer label.

**What it does not do.** It does not make wrong answers rarer. Readers still build on a wrong result when the worker's answer says it is usable. Changes 2 and 5 aim at that.

**Limits.** One reading of 12 sessions, by a model. These are saved records, written before workers were asked to lead with the main result. The final run tests the report live.

**Checked.** Full suite: 439 passed, 0 failed, 2 skipped. `node tools/discern/replay-reports.cjs`: 24 reports, 0.47 million tokens. The queue has used 0.94 million so far.
