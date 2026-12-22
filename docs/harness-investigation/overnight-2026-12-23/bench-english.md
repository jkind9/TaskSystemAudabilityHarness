# Scoring plain English with a blind reader

**Passed, narrowly on one bar.** A fresh Luna sees only a session's closing report and answers two questions per item: can the analysis be used, and what is its main number? A script marks the replies against the saved results.

| Check | Bar | Result |
|---|---|---|
| True reports beat reports marked against another queue | 30 points | 32 points (34% against 2%, all set-ups together) |
| Two readings of one report agree | 80% | 90% to 100% |

The 30-point bar holds for all 18 reports together. For our build alone the gap is 20 points, because its reports answer so little.

## Baseline, from the 22 December queue run

| | Plain Luna | Superpowers | Fixed dev `167ecf8` |
|---|---:|---:|---:|
| Questions a reader answers correctly | 43% | 37% | **22%** |
| Is the analysis usable? | 33% | 22% | 14% |
| What is the main number? | 58% | 58% | 33% |
| Words per report | 76 | 82 | 79 |
| Words per sentence | 8.1 | 9.0 | 7.5 |
| Numbers per 100 words | 10.8 | 7.9 | 6.1 |
| IDs, paths and codes per report | 5.2 | 8.2 | **12.5** |

**What this says.** Our closing format has four headings: Changed, Checked, Left over and Record. None of them asks what was found. Our reports are as long as the others and spend the words on files, commits and record numbers. By our old measures (short sentences, few numbers) they look the best. By whether a reader learns the outcome, they are the worst.

**Limits.** Each figure for one set-up comes from six reports. The reader is a model, so a person should still read a sample. The questions cover the outcome and one number, not whether the explanation is clear.

Cost: 0.32 million tokens for 36 readings.
