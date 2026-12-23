# Overnight run, 22 to 23 December 2026

**The candidate `fa2be3b` is cheaper than fixed dev `167ecf8`, by about a quarter. It is not shown to give better answers, more trustworthy records or clearer reports. Plain Luna, with no harness, gives similar answers for 56% of the candidate's tokens. I recommend not releasing it yet.** Nothing was installed, pushed or merged.

## The answer in one table

"Queues" are three analyses in one session. "Single" is one analysis per session, from the final run. All on Luna.

| Measure | Plain Luna | Fixed dev | Candidate | Verdict |
|---|---:|---:|---:|---|
| **Correctness:** full marks, single | 19 of 43 | 16 of 43 | 20 of 43 | Not shown: chance explains the gap to fixed dev 22% of the time |
| Full marks, queues | 4 of 18 | 11 of 36 | 11 of 36 | Level with fixed dev |
| **Tokens,** single | 8.9 million | 20.8 million | 16.0 million | 23% below fixed dev, 80% above plain Luna |
| Tokens, two queue runs with both builds | not in both | 26.7 million | 20.7 million | 23% below |
| **Auditability:** closed as good but scored below 2 of 3, single | no record | 9 of 42 | 10 of 42 | No gain |
| Same, queues | no record | 13 of 36 | 10 of 36 | Small, could be chance |
| Named check shows more than valid JSON, queues | no record | 2 of 36 | 2 of 36 | No gain |
| **Plain English:** questions a reader of the closing report answers | 40% | 25%, then 20% | 25%, then 7% | No gain, possibly worse |
| **Code:** official checks passed, repaired build | not run beside it | 152 of 226 | 176 of 226 | Not shown: one weak fixed dev session makes the gap |
| Coding tokens, repaired build | not run beside it | 5.7 million | 4.0 million | 30% below, one session per problem |
| **Structure:** lines in the task system | none | 4,668 | 4,799 | 131 more |

The queue rows were measured on `b05f3ad`. The final candidate is that build plus two repairs to closing coding items, and it was not run on the queues again.

## What each step gained or cost

| Step | Result | In the candidate? |
|---|---|---|
| [Repairs](cand-repairs.md) | Seven logged faults fixed, plus one faulty test | Yes |
| [Fewer commands](cand-calls.md) | 5 board commands for a queue of three, from 11, and no separate Git commands, from 6 | Yes |
| [Shorter instructions](cand-text.md) | Loaded text and queue guide about half the size | Yes |
| [Lean screen](screen-lean.md) | 26% fewer tokens in queues | Yes |
| [Check before closing](cand-check.md) | Real checks on 17 of 18 items, but no fewer wrong answers closed as good | No |
| [Comparison receipt](cand-receipt.md) | Passes its tests; the benchmark has no task that uses it | No |
| [Closing report](cand-english.md) | Readers answer 97% of questions, from 7% for lean | No: it was only tested bundled with the others |
| [Shared helpers](cand-structure.md) | Harness grew by 266 lines, bar missed | No |
| [All of them together](screen-full.md) | Missed its bar: 8 wrong answers closed as good, against 5 for lean | No |
| [Coding screen](screen-coding.md) | Lean missed its bar: 1.9 times fixed dev's tokens. Exposed two faults | Led to the next step |
| [Coding repairs](cand-close.md) | Both faults fixed; 0.50 million tokens per item, from 1.19 | Yes |

## What we learned

1. **Shorter instructions and fewer commands save tokens reliably.** Every analysis comparison between the builds showed a saving of 20% to 26%.
2. **Asking a worker to check its own answer did not catch wrong answers.** The worker that misses a fault in the data tends to write a check that misses it too.
3. **A report built from the records is the largest gain of the night,** and it is not in the candidate.
4. **`finish` treats a new Python environment as the worker's own code.** It refused six of eight coding sessions, and one fixed dev session never reached its second change. Installed dev lists files the same way.

## The test bench

- **It works.** It ran three set-ups side by side, resumed, counted false successes, scored reports with a blind reader and graded public coding tasks.
- **It needs more runs than one night allows.** With two passes it can miss a real gain of 15 points.
- **It should not be trusted for small differences.** Full marks for one build moved from 7 to 4 of 18 between two runs the same night.
- **The auditability script does not read single-task runs.** Those figures came from a one-off count of the same files.
- **Its cost estimate is too low for our builds.** It assumes 0.30 million tokens per single session. Fixed dev used 0.48 and the candidate 0.37.

## What did not go to plan

- **The final run is incomplete:** 130 of 192 sessions. I cut it from three passes to two, and it then hit its token cap. [Details](final-long.md)
- **The Claude comparison was not run.** Three single Haiku sessions showed no break. [Details](final-claude.md)
- **I added one step** after the lean build failed the coding screen: repair both faults and run the same problems again. The failed result stands.
- **One of four plain Luna coding programs has no grade.** The official grader timed out on it twice.

About 148 of 150 million worker tokens were used, all on Luna or Haiku.

## Decisions for you

> The [plan for the next version](../next-version-plan.md) now settles 1, 2, 4 and 5. Decisions 3, 6 and 7 are still open.

1. **What to build next.** Recommended: the candidate plus the closing report alone, tested on queues before anything else is added. About 40 million tokens for two passes of three set-ups.
2. **Whether to finish the final run.** 62 sessions, about 24 million tokens. I would skip it if you choose the build above, because that build needs its own final run.
3. **The `.venv` fault in installed dev.** The fix is a few lines and could go to dev by itself. I recommend it.
4. **The retired commands** in `task.js` (`new`, `start`, `move`, `ready`, `verify`, `audit`, `renumber`, `lint`). Removing them would make the harness smaller than fixed dev. Someone must first check that no board uses them.
5. **Longer closing reports.** The report that readers understood is about 129 words, against 60 to 75. Is that acceptable?
6. **Read [twelve unlabelled reports](reading-sample.md).** So far only a model has judged them.
7. **Later:** API keys for Vendor Onboarding, the second benchmark, and a person to settle disputed grades.
