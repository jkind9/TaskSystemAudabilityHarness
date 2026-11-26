# Study 5: a shorter worker brief and a smaller tool roster for queue lanes

A **lane** is one Claude Code session that works down an experiment queue without the owner. This study asks whether two changes make a lane cheaper without making its work worse:

- **Compact brief.** `task.js next --brief` prints one item with everything a worker needs. The shorter version says each repeated note once, with every item that left it, and points to the board for history. Nothing the worker needs is removed. The code is in [`harness/task-system/queue.js`](../../harness/task-system/queue.js), tested by [`test_compact_briefs.js`](../../harness/task-system/tests/test_compact_briefs.js).
- **Lane tool roster.** Claude Code sends the definitions of every built-in tool with every request. A lane that needs six of them can be started with only those.

The plan, with the checks made before any run and the rules fixed in advance, is [docs/study-5-plan.md](../../docs/study-5-plan.md). The results are in [docs/study-5.md](../../docs/study-5.md); every score and receipt is in [results/](results/).

## Arms

| Arm | Harness copy | Tools |
| --- | --- | --- |
| A | Deployed harness (`353db80`), unchanged | Claude Code's defaults |
| B | A plus the compact brief | Claude Code's defaults |
| C | Same as B | `Bash,Read,Write,Edit,Grep,Glob` |

All arms share one pinned protocol: the owner's end goal, the kickoff text, the model (`claude-haiku-5-5`), a 100,000-token compaction window, Study 4's queue, owner messages, research session and graders. B minus A measures the brief. C minus B measures the roster. C minus A measures both.

## Files

| File | What it does |
| --- | --- |
| [`e2e/make-protocol.cjs`](e2e/make-protocol.cjs) | Writes `protocol.json`: the end goal and the kickoff |
| [`protocol.json`](protocol.json) | The pinned protocol every run uses (its SHA-256 is recorded in each run) |
| [`../study-004/e2e/run4.cjs`](../study-004/e2e/run4.cjs) | Study 4's runner, with `--protocol` (seeds the end goal, replaces the kickoff) and `--tools` (the lane's tools). Without them it is unchanged |
| [`e2e/campaign.cjs`](e2e/campaign.cjs) | Runs the arms over rounds, one lane at a time, scores each and keeps a receipt |
| [`e2e/score5.cjs`](e2e/score5.cjs) | One run's score: verified outcomes, whole-run cost from the CLI's ledger, transcript detail, quality measures |
| [`e2e/summarise5.cjs`](e2e/summarise5.cjs) | Tables over all the scores, with paired differences between the arms |
| [`e2e/composition.cjs`](e2e/composition.cjs) | What fills a lane's requests, rebuilt from the request records in its transcript |
| [`e2e/brief-perf.cjs`](e2e/brief-perf.cjs) | Size and time of the brief on boards of 1 to 500 finished items |
| [`e2e/coding-fixture.cjs`](e2e/coding-fixture.cjs), [`e2e/coding-run.cjs`](e2e/coding-run.cjs) | A small coding queue with hidden tests, run and graded with the harness's own duplicate and complexity checks |
| [`e2e/packet5.cjs`](e2e/packet5.cjs) | Builds a blinded packet (READMEs, briefs, end-of-item replies) for the language review |
| [`e2e/blind5.cjs`](e2e/blind5.cjs) | Joins the blind reviewers' scores with the key and computes the paired language rule |
| [`e2e/analysis5.cjs`](e2e/analysis5.cjs) | Every table in the report, from the score files |
| [`e2e/regrade5.cjs`](e2e/regrade5.cjs) | The labelled regrade in [`results/regrade/`](results/regrade/summary.md): the fixed scorer and page grader on the saved runs, beside the original scores, which stay unchanged |
| [`e2e/page-fidelity.cjs`](e2e/page-fidelity.cjs) | Whether the committed session page matched the board at every commit |
| [`e2e/page-readability.cjs`](e2e/page-readability.cjs) | Renders boards in the old and new page layouts for blind readers, and grades their answers |
| [`e2e/reseed-run.cjs`](e2e/reseed-run.cjs) | A fresh session handed a mid-queue board: does it carry on rightly from its session-start note? |
| [`e2e/clean-run.cjs`](e2e/clean-run.cjs) | Runs a command without this session's own Claude variables, on the frozen binary |

## Run it

```bash
node follow-up/study-005/e2e/make-protocol.cjs follow-up/study-005/protocol.json
node follow-up/study-005/e2e/campaign.cjs --root <study folder> --control <harness copy A> --variant <harness copy B> --protocol follow-up/study-005/protocol.json --bin <claude.exe> --rounds 3
node follow-up/study-005/e2e/summarise5.cjs <study folder>/scores --out summary.json
```

The harness copies are plain folders (`git archive <commit> harness`, then the changed files for B). They must sit outside any folder with a `task_list/`, and so must the study folder. The binary is a copy of one Claude Code version, so an update cannot change the runs halfway. Python must be on the path: the graders run the fixture's own evaluator. Runs use the owner's Claude login and Haiku 5.5.
