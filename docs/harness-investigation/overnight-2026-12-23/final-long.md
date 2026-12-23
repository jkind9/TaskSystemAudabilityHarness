# Final: candidate against fixed dev and no harness

**Inconclusive, and incomplete. The candidate `fa2be3b` used 23% fewer tokens than fixed dev. It is not shown to give better answers than fixed dev or than plain Luna.** It costs 1.8 times plain Luna's tokens.

The run stopped at its 45 million token cap after 130 of 192 sessions. All 32 public DISCERN practice tasks were done once by every set-up. The second pass covers 11 tasks. The cap decided when it stopped, not the scores.

| | Plain Luna | Fixed dev `167ecf8` | Candidate `fa2be3b` |
|---|---:|---:|---:|
| Full marks | 19 of 43 | 16 of 43 | 20 of 43 |
| Mean score, out of 3 | 1.92 | 2.05 | 2.14 |
| Faulty data, full marks | 12 of 33 | 9 of 33 | 14 of 33 |
| Clean data, full marks | 7 of 10 | 7 of 10 | 6 of 10 |
| Raw tokens | 8.9 million | 20.8 million | 16.0 million |
| Minutes per session | 3.2 | 5.0 | 4.4 |

| Candidate against | Full marks | Range that fits the data (95%) | Chance alone | Tokens |
|---|---:|---:|---:|---:|
| Fixed dev | +9 points | 0 to +21 | 22% | 0.77 times |
| Plain Luna | +2 points | −8 to +13 | 100% | 1.80 times |

The rule asks for a gain of at least 10 points that chance explains at most 5% of the time, with no large drop on clean data and tokens no more than 1.1 times. The token part is met against fixed dev. The gain part is not met against either.

## Can the record be trusted?

Counted on the 42 task runs that all three finished in time. A false success is an item closed as adopted or measured that scored below 2 out of 3.

| | Plain Luna | Fixed dev | Candidate |
|---|---:|---:|---:|
| Scored below 2 | 15 | 11 | 11 |
| ...with no warning that the analysis is unusable | 9 | 9 | 8 |
| False successes | no record | 9 | 10 |

**Neither harness build tells the reader when an answer is wrong.** Nearly every weak answer was closed as a success in both. The usual audit script reads queue sessions of several items, not these single-item sessions, so these counts came from a one-off script over the same saved files.

## Limits

- **Two passes were planned instead of three, and the second was cut short.** Small real gains can be missed.
- **My cost estimate was too low.** I expected about 37 million tokens for two passes. Fixed dev cost 0.48 million per session, against the 0.25 million measured on 22 December. The package `gseapy` was added since then, and sessions have been longer all night.
- **One candidate session ran past 15 minutes** and recorded no tokens, so the candidate's total is slightly low. Its pair is left out of the comparisons.
- **The result has now been read.** The missing 62 sessions can still be run with the same command and no change of plan, for about 24 million tokens. That would complete the planned run, not start a fresh one.

**Cost.** 45.8 million recorded tokens and 2 hours 15 minutes.
