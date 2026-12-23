# Candidate: close coding items without wasted calls

**Passed. Build `fa2be3b` goes to the final run.** It is the lean build `b05f3ad` plus two repairs.

1. **Installed packages are no longer checked as the worker's code.** `finish` leaves out untracked files in `.venv`, `venv` and `node_modules`. Tracked copies are still checked.
2. **The guide, `finish --help` and one refusal now show how to close a coding item.** One command runs the test, closes the item, commits it and takes the next one.

| Bar | Result |
|---|---|
| The harness suite passes | 429 passed, 0 failed, 2 skipped (they need an old history file) |
| No refusal over `.venv` files | None. Fixed dev had two sessions refused for this in the same run |
| Checks passed no more than 5 points below fixed dev | 78% against 67% |
| Tokens per item below the first lean build's 1.19 million | 0.50 million |

The same four public coding problems, two changes each in one Luna session, side by side:

| | Fixed dev `167ecf8` | Candidate `fa2be3b` |
|---|---:|---:|
| Checks passed | 152 of 226 | 176 of 226 |
| Requirements of the first change still met | 97 of 145 | 107 of 145 |
| Raw tokens | 5.7 million | 4.0 million |
| Complexity share (branching inside functions scoring over 10) | 72% | 71% |
| Repeated lines per 100 | 0.0 | 0.0 |
| Program lines, mean | 383 | 310 |
| Both changes closed on the board | 4 of 4 | 4 of 4 |

| Checks passed | Fixed dev | Candidate |
|---|---:|---:|
| dag_execution, of 41 | 19 | 16 |
| etl_pipeline, of 73 | 68 | 65 |
| database_migration, of 62 | 57 | 61 |
| file_backup, of 50 | 8 | 34 |

**The code is not shown to be better.** The whole gap comes from one weak file_backup session in fixed dev. In the first screen the same build scored 34 there. Each build was ahead on two problems.

**The token saving is 30% here, from one session per problem.** Session costs vary widely: the first lean build spent 5.75 million on dag_execution and this one 2.23 million. Some of that fall is chance.

**These are the problems that exposed the faults,** so this run shows the faults are gone. It is not an independent test of the build.

**One item closed as inconclusive.** The candidate's first dag_execution change was committed with that verdict; the second was closed as adopted.

One existing test was changed, because it fixed the old wording of `finish --help`. Two tests were added.

**Cost.** 9.7 million tokens and about 20 minutes.
