# Comparing three set-ups in one long run

**Passed.** `run.cjs long` now takes `--arms stock,<old>,<new>` and judges the last name against each of the others with the rule already in `tasks.json`. `--cap <million tokens>` starts no new run once the campaign has used that many, and a resumed campaign counts what it already spent.

| Check | Result |
|---|---|
| Tests | 26 of 26 pass, including the cap, resuming, and a stopped service |
| Three set-ups, three passes, dry run | 288 runs |
| Saved two-way and queue reports made again | Two are identical. `same-luna-long` gained one sentence on the mean score, which was added to the report format on 22 December after it was made. Its numbers are unchanged. |
| Three-way report on saved runs | A copy of one side gives the same verdict and numbers against both |
| Tasks load in the Codex sandbox | 32 of 32 |

The dry run's own estimate for the final comparison is 86 million tokens, because it assumes our build's cost for every run. From measured averages (plain Luna 0.13 million, fixed dev 0.25 million) it is about 60 million.
