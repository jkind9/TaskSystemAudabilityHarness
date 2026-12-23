# Second round: the four remaining coding sessions

**Inconclusive.** All six sessions finished, but one could not be graded. It is the new build's program for `sith`, so the comparison that matters is missing half its evidence.

The grader stops after six minutes. It hit that limit twice on this program. The other two programs for the same problem were graded normally. The likely reason is that this program hangs on one of the checks. I did not confirm that. If so, it is a fault in the new build's code, not bad luck in the test.

Each figure is one GPT-6 Luna session, which made two changes to one program.

| | Plain Luna | Overnight candidate (`fa2be3b`) | New build (`1c82b25`) |
|---|---:|---:|---:|
| `sith`: checks passed | 62 of 75 | 68 of 75 | not graded |
| `sith`: tokens, millions | 1.30 | 4.74 | 1.59 |
| `sith`: share of complexity in tangled functions | 75% | 77% | 78% |
| `eve_jump_planner`: checks passed | 6 of 19 | 4 of 19 | 6 of 19 |
| `eve_jump_planner`: tokens, millions | 1.03 | 0.71 | 0.82 |
| `eve_jump_planner`: share of complexity in tangled functions | 90% | 59% | 50% |
| Repeated lines, both problems | 0 | 0 | 0 |

**What it does show**

- The new build used 2.41 million tokens in total, against 5.45 for the candidate and 2.33 for plain Luna. One very long candidate session causes most of that gap.
- `eve_jump_planner` was hard for every build. None passed more than 6 of 19 checks.
- The harness did not prevent tangled functions. This fits the redesign's finding that a [warning about nesting](../redesign/3-code-structure.md) is the better aim.

**What happens next.** No more runs. The owner has moved the work to the [redesign](../redesign/README.md), and the main queue is paused.

**Checked.** `coding.cjs run`, resumed, then `coding.cjs grade` twice. This item used 4.15 million tokens, and the second round has used 7.1 of its 27 million.
