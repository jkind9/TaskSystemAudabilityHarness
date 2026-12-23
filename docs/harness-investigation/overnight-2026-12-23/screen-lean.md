# Screen: is the lean candidate cheaper without being worse?

**Passed. The lean build is `b05f3ad`:** repairs, fewer commands and shorter instructions. Luna, three tasks per session, the same nine tasks twice for each set-up, side by side.

| Bar | Result |
|---|---|
| Tokens per item at least 15% below fixed dev | 26% below: 9.5 million against 12.8 million for 18 items |
| Every item closed on the board | 18 of 18 |
| Full marks no more than 3 of 18 below fixed dev | 7 against 6 |

| | Plain Luna | Fixed dev `167ecf8` | Lean `b05f3ad` |
|---|---:|---:|---:|
| Full marks | 4 of 18 | 6 of 18 | 7 of 18 |
| Mean score, out of 3 | 1.78 | 1.83 | 2.06 |
| Raw tokens | 8.3 million | 12.8 million | 9.5 million |
| Commands per item | 10.8 | 16.1 | 12.2 |
| Board commands per item | 0 | 4.4 | 2.4 |
| Closed as adopted or measured but scored below 2 | no record | 7 of 18 | 5 of 18 |
| Named check shows more than valid JSON | no record | 0 of 18 | 2 of 18 |
| Questions a reader of the closing report answers | 40% | 25% | 25% |

**The scores do not show better answers.** Against plain Luna, chance alone would give the lean build's gap 38% of the time. Earlier the same evening plain Luna scored highest on these tasks, 8 of 18. With 18 items per set-up, swings of this size are normal.

**What workers did with the new commands.** All six sessions joined with one command and used `--commit` for every item. Most used `--next`. Two made an extra commit by hand.

**A gap this exposed.** One worker put its check and `finish` in a single command. The check failed, `finish` could not know, and the item closed and the next was claimed. The worker noticed and repaired the file afterwards, so the recorded file no longer matches the final one. Candidate 4 has `finish` run the check itself.

**Cost.** 30.9 million tokens and 52 minutes, against an estimate of 17 million and 35 minutes. Sessions were longer for every set-up, plain Luna included, than in the 22 December queue run. The package `gseapy` was added between the two runs, so do not compare them directly. The night's later runs need trimming to stay under the cap.
