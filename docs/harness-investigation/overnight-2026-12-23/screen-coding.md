# Screen: code quality on public coding tasks

**Missed. The lean build `b05f3ad` wrote code that passed as many checks, but used 1.9 times fixed dev's tokens.** Four SlopCodeBench problems, two changes each in one Luna session, graded by the benchmark's own grader. One session per problem and set-up, so differences are rough.

| Bar, against fixed dev `167ecf8` | Result |
|---|---|
| Checks passed no more than 5 points lower | Met: 79% against 78% |
| Requirements of the first change still met: no worse | Met: 78% against 76% |
| Complexity share does not rise | **Missed:** 72% against 66% |
| Repeated lines do not rise | Met: 0.0 against 1.8 per 100 |
| Tokens lower | **Missed:** 9.5 million against 4.9 million |

Complexity share is the part of the program's branching that sits in functions scoring over 10.

| | Plain Luna | Fixed dev | Lean |
|---|---:|---:|---:|
| Checks passed, all graded problems | 141 of 176 | 176 of 226 | 179 of 226 |
| Checks passed, the three problems graded for all | 141 of 176 | 142 of 176 | 145 of 176 |
| Program lines, mean | 346 | 390 | 404 |
| Minutes per session | 6.5 | 8.9 | 12.1 |
| Both changes closed on the board | no board | 3 of 4 | 4 of 4 |

| Raw tokens, millions | Plain Luna | Fixed dev | Lean |
|---|---:|---:|---:|
| dag_execution | 2.18 | 1.75 | 5.75 |
| etl_pipeline | 0.28 | 1.14 | 0.59 |
| database_migration | 0.32 | 1.08 | 1.34 |
| file_backup | 0.65 | 0.93 | 1.79 |

Plain Luna's file_backup program ran past the grader's 6 minutes twice, so it has no grade.

**Neither harness build improved the code enough to show here.** Plain Luna passed about as many checks for 2.8 million tokens.

## Why lean cost more

- **One problem is most of the gap.** Lean's dag_execution session tested and corrected its program many more times, and passed 18 checks against 12. Fixed dev's session never started the second change, so its 1.75 million covers half the work. Without this problem lean used 3.7 million and fixed dev 3.1 million, still 18% more.
- **`finish` checked files the worker did not write.** The task asked for a Python environment. `finish` read pip's own files in `.venv` as new code and refused over about 1,220 repeated blocks. This hit 3 of 4 sessions in each build. In fixed dev's dag_execution session the worker could not delete the folder, so the item stayed open and the second change was never started. This fault is older than the candidate.
- **The shorter guide did not say enough about closing a coding item.** All four lean sessions asked for `finish --help`. Two then read the harness's own source, about 30,000 characters in the worst case. No fixed dev session did that.

Both faults are repaired in the next item and the same problems run again. This result stands as it is.

**Cost.** 17.8 million raw tokens in all and about 30 minutes, against an estimate of 15 million and 60 minutes.
