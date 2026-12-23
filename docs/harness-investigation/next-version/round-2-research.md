# Research for a second round

**23 December 2026. Nothing here has been built.** The first round cannot end in "adopt", because its [analysis](final-analysis.md) and [coding](final-coding.md) tests ran out of tokens. This page is the basis for the [second round](round-2-plan.md).

**The question:** workers do not notice their own weak answers. What outside the worker could, at a cost worth paying?

## What we measured on our own saved runs (no tokens)

557 saved runs of 32 practice tasks, all builds and models together. "Weak" means below 2 of 3.

- **Some tasks go wrong the same way every time.** Four tasks were weak in every run, which is 47 of the 202 weak runs. `bulk_rnaseq/de/1` scored 0 in 12 of 12 runs, and all 12 said the result was usable.
- **A second run would often repeat the mistake.** After a weak run, another run of the same task was good 32% of the time. Counting each task once, it was 51%.
- **So running a task twice and comparing** could catch between a third and a half of weak answers at the very best, for about twice the tokens. After a good run, another run was weak 18% of the time, and each of those could raise a false alarm.
- **Comparing only the "usable" flag is weaker still.** A second run disagreed with the flag for 25% of weak runs and 8% of good ones.

## What others found

These are preprints. A helper model read them, partly from summaries, so check a figure at its source before relying on it.

| Idea | Finding | What it means here |
|---|---|---|
| Review in a fresh session that sees only the result ([2603.12123](https://arxiv.org/html/2603.12123v1)) | Found 27.1% of planted errors, against 24.2% for self-review. 31.5% of its alarms were right, against 25.8%. | Better than self-review, but weak. About two alarms in three were false. |
| Flag tasks where repeated runs disagree ([2602.11619](https://arxiv.org/html/2602.11619)) | 82 to 87% right where runs agreed, 41 to 65% where they did not. Three runs cost three times as much. | A real signal on question answering. Our own runs above show a low ceiling. |
| Tokens per run ([2604.22750](https://arxiv.org/pdf/2604.22750), abstract only) | Runs of one task can differ by up to 30 times in tokens, and more tokens did not mean more right answers. | Our own token ratios from three queues, 0.56 to 2.41, are not enough to judge a build. |

I found no study that measures a fresh reviewer on data analysis answers.

## What this points to

1. **Do not build "run it twice".** The ceiling is too low for the price.
2. **Test the fresh reviewer on saved answers first**, as the queue already plans (`next-reviewer`). Expect it to be weak, and stop the idea if it misses its rule.
3. **Leave the "not usable" conflict as it is.** In 235 saved records, 35 were closed as good although their own file said not usable. 17 of those answers were weak and 18 were right, so the conflict says little about quality. The new report already prints it.
4. **Judge tokens on many paired sessions of short tasks,** not on three long queues.
