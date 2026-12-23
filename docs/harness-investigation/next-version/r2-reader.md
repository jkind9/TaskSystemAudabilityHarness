# Second round, step 1: the model reader on the live reports

**Missed. Not adopted.** The new build's reports scored 22 points above the overnight candidate's. The rule needed 30.

**Owner: please read [your six reports](owner-reading.md) before this page.** It says things about the builds.

A fresh Luna read each closing message from the final test and said what was learned, what could make it wrong and whether to build on it. A second Luna marked the answers against the saved results. The control marks the same answers against a different queue, to remove lucky hits. Ten messages, two readings each.

| | Plain Luna | Fixed dev | Candidate (`fa2be3b`) | New build (`1c82b25`) |
|---|---:|---:|---:|---:|
| Right | 44% | 14% | 28% | 57% |
| Control | 0% | 0% | 6% | 13% |
| **Right, less the control** | **44%** | **14%** | **22%** | **44%** |
| What was learned | 100% | 17% | 28% | 67% |
| What could make it wrong | 17% | 25% | 44% | 44% |
| Whether to build on it | 17% | 0% | 11% | 61% |
| Weak results the reader would build on | 0 of 2 | 0 of 2 | 0 of 4 | 0 of 6 |

**One empty reading decides the result.** One of the new build's six readings came back with no usable reply. The script marked it as nine wrong answers. Without it the gap would be 31 points, which passes. The script's score was the one set beforehand, so it stands. The honest reading is that this test is too small: one lost reply moves the result by 9 points.

**Plain Luna did as well with no harness.** Its messages say what was found. They rarely say what could be wrong or whether to use the result, which is where the new build's messages are better. Plain Luna has only the two easier queues here.

**What went wrong in the report itself**

- In queue 2 the worker rewrote the lines the tool gave it and dropped all three limits. Neither reading of that queue got a limit right.
- `finish` tells the worker to "correct anything that is wrong". That invites a rewrite.

**What happens next.** As the [plan](round-2-plan.md) says for a miss: fix the report and test it on saved sessions before any large run. The scoring script will also treat an empty reply as a failed reading and ask again.

**Checked.** `reader-open.cjs private/discern/campaigns/next-final 2 0.5`: complete, 0.40 million tokens.
