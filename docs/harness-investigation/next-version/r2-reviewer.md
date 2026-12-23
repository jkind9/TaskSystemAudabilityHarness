# Second round: a separate reviewer on saved answers

**Missed. The idea is dropped.** The reviewer flagged weak answers only slightly more often than good ones.

A fresh GPT-6 Luna got the request, the data and one saved answer. It did not see the reasoning, the score or how many answers were weak. It could run about six commands, then said whether the owner can rely on the answer, and why.

| | Result | Rule |
|---|---:|---|
| Weak answers flagged | 5 of 12 | at least 7: **missed** |
| Good answers flagged | 4 of 12 | at most 2: **missed** |

**Why it fails**

- **It repeats the calculation and agrees with it.** For most weak answers it passed, it wrote that the numbers "reproduce". The mistake was in the method, so repeating the method confirms it.
- **It is not steady.** Two saved answers gave the same wrong half-life for the same data. It passed one and rejected the other. It also split on both pairs of weak answers from `bulk_rnaseq/de/1` and `cf_gwas/locus/17`.
- **Some of its complaints about good answers are fair.** For example, one answer missed a second repeated patient sample. They did not make the answer weak by the benchmark's marks.

**Cost.** 1.99 million tokens for 24 reviews, about 83,000 each. A plain Luna session on a single task averaged 206,000 in the last round.

**How the answers were picked.** By a fixed seed from 156 saved answers that claimed to be usable. No more than two weak ones per task. Four of the good ones come from the same tasks as weak ones. Four tasks were left out before any verdict: three where the grading is disputed, and one where the weak answers had the right main number.

**Limits.** One model, one prompt, 24 answers. A stronger model might do better. The board allows only Luna and Haiku.

**What this closes.** Four ways to catch a worker's weak answers have now failed or look too weak: the worker's own check, asking the worker, a fresh reviewer, and running the task twice. The harness should not claim to catch wrong answers.

**Checked.** `review.cjs trial 2.2`: 24 of 24 reviewed. No reviewer tried to reach files outside its folder.
