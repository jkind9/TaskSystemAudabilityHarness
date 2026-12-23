# When a queue should change course

## What to do, and why

Give every job that uses A's findings a wait on `A:result`, so an inconclusive file cannot start it.
Use plain `A` only for work like cleanup that can follow any outcome.
Record what changes and why before spending more.

## What we knew

The queue offers the first ready job by rank. Another runner can request any ready job by name. Putting a check first leaves the original job available. At `1c82b25`, a failed run already blocks a result wait. An inconclusive run with an intact file passes it. A separate wait, `A:adopted`, requires an adopted verdict. [Earlier tests](../next-version/next-rely.md) found workers vouched for all four weak answers when asked.

## What the research says

Two peer-reviewed comparisons point in different directions.

- [AdaPlanner, NeurIPS 2023, table 2](https://arxiv.org/pdf/2305.16653) solved 80.60% of 134 simulated household tasks with GPT-3.5 against 47.76% for ReAct. It revised plans using feedback. Examples and prompts also differed, so the 32.84 point gain cannot be credited to replanning alone.
- [Huang et al., ICLR 2024, table 3](https://arxiv.org/pdf/2310.01798) saw GPT-3.5 maths accuracy fall from 75.9% to 75.1% then 74.7% on 1,319 questions after two rounds of self-correction without an outside check. Ask for a new observation before another attempt.

[Adaptive experiments, 2018](https://link.springer.com/article/10.1186/s12916-018-1017-7) set decision rules ahead of time. In one example in this peer-reviewed review, researchers dropped two of three doses halfway through a planned 336-person trial. They kept the promising dose and control.

Three practice guides give rules without comparative samples or effect estimates. [Google incident response, 2016](https://sre.google/sre-book/managing-incidents/) keeps one live record. [Scrum, 2020](https://scrumguides.org/scrum-guide.html) allows scope changes but reserves cancellation for the product owner. [AWS Step Functions, undated](https://docs.aws.amazon.com/step-functions/latest/dg/concepts-error-handling.html) limits retries before switching to error handling. No evidence found for an optimal retry count here.

## What we tested

[Rules written first](../../../tools/redesign/6-changing-queue/rules.md). Ten scratch queues each ran three ways. B needs A's result. A script supplied the intended choice for failed or inconclusive A. It wrote a note and added one check, skipped B or stopped that line of work. The tool column adds only the stricter result wait.

Each cell shows the next offer. A star means another runner could still request B when it should wait. Stop and skip both leave cleanup next.

| Surprise | Wanted | Today | Instruction | Tool |
|---|---|---|---|---|
| Setup crashed | Check | Cleanup | Check | Check |
| Budget gone | Stop | Cleanup | Cleanup | Cleanup |
| Counts disagree | Check | B* | Check* | Check |
| Missing samples | Check | B* | Check* | Check |
| Trial pointless | Skip | B* | Cleanup | Cleanup |
| Still unclear | Stop | B* | B* | Cleanup |
| Rounding | B | B | B | B |
| Clean control | B | B | B | B |
| Useful negative | B | B | B | B |
| Conflict marked measured | Check | B* | B* | B* |

Right next offer and access after action scored 4, 6 and 9 out of 10 respectively. **Instruction alone missed.** Before the note all four inconclusive cases exposed B. **Tool passed** its narrower rule. It held all six flagged cases immediately. Cleanup and unrelated work stayed available on all 30 boards. The script cannot tell whether a model chooses wisely.

[Saved analysis runs](../next-version/final-analysis.md) show the limit. Scores by queue were 3/3/3, 3/3/0 and 3/1/1. Only the zero was inconclusive. A result wait would catch one of three scores below two and hold none of six good answers. The other eight verdicts were measured.

## Decisions for the new harness

| Keep, change, drop or add | What exactly | Evidence, and how strong | Patch file, or none | Files it touches | Tests that must pass | How to undo it |
|---|---|---|---|---|---|---|
| Change | Exclude inconclusive from result waits | Direct, four releases prevented | [6-hold](patches/6-hold.patch) | harness/task-system/queue.js | Ten boards and suite | Reverse patch |
| Keep | Plain waits for order only | Direct, 30 cleanup checks | None | queue.js | Queue claims | Restore old plans |
| Drop | Relying on a note alone | Direct, four early releases | None | Queue instructions | Second runner refused | Remove instruction |

Use this wording.

> Failed, inconclusive or contradicted? Name the affected job. Say why it can proceed, check one fact, replace or skip it, or leave it held for the owner. Record the reason first. If the check cannot fit the remaining budget or fails to settle it, stop that branch.

Mark known unresolved contradictions inconclusive at finish. For a new plan use `--waits-on A:result` when adding B. In PowerShell set `$task` to the harness CLI path. Run the middle three commands only if the probe confirms duplicates.

```powershell
node $task queue note decisions "A blocks B. Counts differ. Count rows once." --append
node $task queue add "Count A rows once" --id probe --rank 0

node $task queue note decisions "Probe confirmed duplicates. Replace B with deduplicated analysis." --append
node $task queue skip B "Duplicates invalidate B"
node $task queue add "Analyse unique rows" --id B2 --waits-on probe:result

node $task queue note decisions
node $task queue status --full
```

The last two commands show the decision history and current work. Notes rely on the runner. Never clear a wait just to get past it.

## Not settled

One check is a conservative proposal. The owner sets spending authority. Replay disagreements with a second check before increasing it. For hidden conflicts, first test a count comparison against the saved weak answers. Try a late contradiction on a running job before relying on holds there.

## How to repeat it

From candidate-review with the lab at 1c82b25, clone it to `private/topic6-base` before applying the patch in the lab. Keep the private `next-final` campaign under `private/discern/campaigns`. Run `node tools/redesign/6-changing-queue/check.cjs` and compare [all results](../../../kept-data/redesign/6-changing-queue/results.json). Run `node tools/redesign/run-harness-tests.cjs private/lab-6-changing-queue` (447 passed, 2 skipped, 0 failed). Clean patch check passed. Saved workers used GPT-6 Luna. No live workers or new test tokens were needed for readiness checks.
