# Candidate 4: one independent check before closing

**Passed its tests.** Commit `ea8da9a` in the candidate copy. Whether it catches more wrong work is tested live in `screen-full`.

An item can close as `adopted` or `measured` only after a check of its main result by a different route. `finish` runs that check itself, so it cannot be invented, stale or failed.

| Case | What happens |
|---|---|
| No check given | Refused, with how to write one |
| A check that only shows the file is readable | Refused |
| The check exits with an error | The item stays open, its output is shown, and the next item is not claimed |
| The check prints nothing, or changes the result file | Refused |
| The two routes cannot be reconciled | The item can close as `inconclusive` |
| No second route is possible | `--unchecked "<why>"` closes it. The record and the queue page say it was not checked. |
| A coding fix closed with `--run` | No extra step |

**Different from the plan.** The plan had `finish` look for the named command in the session's log. Running it is simpler and stronger, and it works the same on Claude and Codex.

**Commands.** No more than before: the check replaces the one a worker had to run and describe. The worker does have to write a script.

**Checked.** Five new tests, 434 in the full suite, 0 failures, 2 skipped as before. Nine older tests closed items without a check. Two of them showed that an owner hold should be reported before a missing check, so the order was changed. The rest now state that their fixture has no check. The build works a queue of three in both the Codex and Claude sandboxes.

**General wording.** The guide asks for a recomputation, an independent source or a known value. It names no fault or subject from the benchmark.
