# Screen: do the new checks earn their tokens?

**No. The lean build `b05f3ad` goes to the final run.** The choice was made by the bar set beforehand, and recorded before that run started.

The full build `a265f6a` is the lean build plus a check that `finish` runs itself, comparison receipts, a closing report and shared helper code. Luna worked the same nine tasks twice for each set-up, three tasks per session, side by side. A false success is an item closed as adopted or measured that scored below 2 out of 3.

| Bar for choosing the full build | Result |
|---|---|
| False successes at least 3 of 18 below lean | Missed: 8 against 5, so 3 higher |
| Tokens per item at or below fixed dev | Level: 13.9 million each for 18 items |

| | Lean `b05f3ad` | Full `a265f6a` | Fixed dev `167ecf8` |
|---|---:|---:|---:|
| Full marks | 4 of 18 | 5 of 18 | 5 of 18 |
| Mean score, out of 3 | 1.50 | 1.67 | 1.72 |
| Raw tokens | 11.2 million | 13.9 million | 13.9 million |
| False successes | 5 of 18 | 8 of 18 | 6 of 18 |
| Low score with no warning that the analysis is unusable | 5 of 18 | 5 of 18 | 4 of 18 |
| Named check shows more than valid JSON | 0 of 18 | 17 of 18 | 2 of 18 |
| Questions a reader of the closing report answers | 7% | 97% | 20% |
| Same questions, marked against another queue (control) | 0% | 36% | 0% |
| Words per closing report | 60 | 129 | 75 |
| Board commands per item | 2.6 | 3.2 | 4.2 |

**The second check did what it was built to do, and it did not help.** Workers ran a real check on 17 of 18 items. Items were still closed as successes with wrong analysis. A check written by the worker who made the mistake tends to repeat the mistake.

**The closing report worked.** Readers answered 97% of questions against 7% for lean. It was not tested on its own, so its share of the extra 24% tokens is unknown. Lean plus the closing report is the obvious next build to test. It was not built tonight, because that would change the candidate after seeing results.

**What choosing lean gives up.** Its closing reports are the hardest of the three to read: 7% here and 25% in the first screen. Its named checks showed little more than valid JSON in both screens. Lean saves tokens; it does not meet the auditability goal.

**Scores do not separate the builds.** Lean had the lowest mean here and the highest in the first screen, 2.06. Chance alone explains the gaps in both.

**Tokens repeat better.** Lean used 19% less than fixed dev here and 26% less in the first screen.

**Cost.** About 39.3 million tokens, over the 36 million cap for this run. The cap stops new sessions but lets running ones finish.
