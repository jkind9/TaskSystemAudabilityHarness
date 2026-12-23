# Change 5: ask whether each result can be relied on

**Missed. Not adopted.** Asked outright, workers said "yes" every time, including for four weak answers.

`finish` asked for "yes", "no" or "unsure", with a reason. Eight practice tasks, one Luna session each, in both builds side by side. Past runs often got the first four wrong and the last four right.

| | Without (`1c82b25`) | With (`dbfc94c`) | Rule |
|---|---:|---:|---|
| Weak answers (below 2 of 3) closed as good | 1 | 4 | at least 2 fewer: **missed** |
| Right answers marked doubtful | 0 | 0 | at most 1 more: **met** |
| Raw tokens | 2.12 million | 2.11 million | at most 15% more: **met** |
| Full marks | 4 of 8 | 4 of 8 | |

This is not only a change of label. The workers' own answer files said "not usable" for 2 of the weak results without the question, and for none with it.

**What the workers wrote**

- All eight answers were "yes". The reasons for the wrong ones sound as good as the rest: "adjusted and simpler models agree on direction for 99.96% of genes".
- Without the question, workers are asked to end the summary by saying whether the result can be relied on. Two of the four weak results were then closed as `not-adopted` or `inconclusive`.
- A likely reason: a short form that starts with "yes" invites a yes, and the worker then finds support for it. One small run cannot prove that.

**What this means.** A worker's own view of its answer does not catch its errors, whether asked as a check (tried overnight) or as a question. If more rounds are needed, the doubt has to come from outside the worker.

**Limits.** Eight pairs, one session each. Without the question, past runs of two of these tasks closed the same weak answers as good, so part of the gap is chance.

**Checked.** `run.cjs long --name next-rely` and `audit.cjs`. Harness suite before the run: 450 passed, 0 failed. The code is on branch `rely-attempt-1`. The queue has used 5.2 of 40 million tokens.
