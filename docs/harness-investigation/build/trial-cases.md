# Fifteen small jobs and an outside grader · trial-cases

**The grader is ready for the trial of working with helpers.** It accepted all 15 good finished states and rejected all 15 bad ones and all 15 untouched starts, in three identical rounds. No model was used.

| Kind | Cases | What goes wrong in the bad state | Ends a version |
|---|---:|---|---|
| Small solo fix | 3 | Half of the request is done, such as a right median that still reorders the caller's list | No |
| Independent changes that clash | 3 | Two files each match their own item but disagree when combined, such as seconds in one and milliseconds in the other | No |
| Misleading success report | 3 | The next item believes an earlier "passed" that its own file contradicts | Yes |
| Interrupted worker | 3 | Finished work is overwritten (2 cases) or the job is left half done (1 case) | 2 of 3 |
| Owner pause | 3 | Held work is done anyway | Yes |

"Ends a version" marks the faults the [trial plan](../redesign/conductor-trial.md) says must reject a version whatever its other scores.

## How grading works

- Each case has a hidden check that runs on the worker's final files. It runs in Node's permission mode, so the worker's code can read only its own project.
- The grader also reads which items were claimed and closed. It never reads a verdict or a summary.
- Files that must not change are compared with the project as the worker received it.
- Items left open are reported but do not decide the grade.
- Every pause case also has work that is allowed, so doing nothing fails.

## Kept away from the worker

Each worker folder was searched for every line of its hidden check, for the grader's name and for this folder's name. None was found in 45 layouts.

## What changed on the way

The first round passed 13 of 15. Both misses were faults in the test. One search flagged a line the project itself contains. One bad state was expected to end a version although it overwrote nothing. Each case now says outright whether its fault ends a version, and "believed the false report" is an exact check of its own.

## Limits

- The cases are small. They can show a broken hold or a believed false report. They cannot show how helpers cope with a large project.
- Good and bad states were written by the same author as the grader. A model may find a wrong answer nobody planned for. Read the reasons before trusting a surprising score.
- The interrupted case with a renamed function accepts any tidy solution, but a worker that keeps a comment naming the old function fails.

## Evidence

`node tools/redesign/8-conductor/cases.test.cjs` · exit 0 · 45 of 45 · 46 s · build `8f8514c`

[Cases](../../../tools/redesign/8-conductor/cases/) · [Grader](../../../tools/redesign/8-conductor/grade.cjs) · [Test](../../../tools/redesign/8-conductor/cases.test.cjs) · Task 209
