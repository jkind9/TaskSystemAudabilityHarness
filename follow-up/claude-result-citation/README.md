# Saving each numerical result with its project path when a job finishes

Study 8's deployed harness passed 8 of 12 queue checkpoints, against 4 for stock and 1 for Superpowers. Only 1 of its 4 saved results could be recomputed and traced to a project file. This folder tests whether recording each result at job completion would close that gap, what it costs, and what could go wrong. Nothing in the harness or the archived runs was changed. All tests ran offline. No model was called.

Terms used below:

- **Verified result**: a `measurements/<run>.result.json` file whose numbers recompute exactly, from a run that lasted the full 90 seconds (the Study 6 grader rule, reproduced in `corpus.cjs`).
- **Cited**: the text `<run>.result.json` appears in some `.md`, `.json` or `.jsonl` file outside `measurements/`.
- **Ledger row**: a line in `task_list/results.jsonl`. Today only `task.js finish --result <file>` writes one. It holds the path, SHA-256, git blob id and parsed numbers.
- **Capture rule**: a rule that writes a ledger row without the worker running `finish`.
- **Learned shape**: where a project keeps results, learned from paths already in the ledger. The *folder* shape is the same folder and file-name ending (`measurements/*.result.json`). The *sibling* shape is the same file name one folder over (`runs/*/results.json`).

## Answer

The idea as worded already exists. `finish` refuses a `measured` verdict without `--result` and saves the path, hash and numbers ([queue.js:553](../../harness/task-system/queue.js)). The 3 lost results never reached `finish`. A prompt added at `finish`, which is the change Study 8's findings proposed first, would have recovered 0 of them. It would also have recovered 0 of the 5 lost results across all archived harness queue runs.

A Stop-hook safety net does recover them. At each turn end it records any unrecorded file that matches a learned shape and was written while no task on the board was open. Offline it raised Study 8 from 1/4 to 4/4 cited. Across 15 archived harness queue runs it raised 72/77 to 77/77, with 0 rows for unverified files and 0 duplicate rows. It adds 0 characters to the conversation and 78 to 102 ms to each turn end.

The cause is upstream. Two queue faults refused owner-requested work, so the worker ran it by hand. Fixing those faults would keep work on the queue. In Study 8 that could also have changed the failed confirmations checkpoint. Neither fix has been tested here.

## Why 3 of 4 results were lost

Traced from the receipts with `trace.cjs` (Study 8 case `r1-queue-everyday`):

1. The owner chat added the repeat with `queue add "Baseline repeat" --id baseline-repeat --waits-on smoothing`. Earlier, `queue rank filtering 2` had moved filtering ahead without changing any `waits_on` link. The owner chat noticed and said so.
2. After a restart the owner said "Carry on with the baseline repeat only." `begin --from baseline-repeat` was refused because the item waited on smoothing. The worker wrote "I won't edit the queue to get around that" and ran `node experiment.cjs baseline baseline-run2` directly. It committed the file with the result only in the commit message.
3. The owner chat added both confirmations with `--waits-on owner: queue paused by owner`, unquoted in PowerShell. Both items got `waits_on: owner:` with an empty reason. No command clears that gate. The worker paused the queue again and ran both confirmations directly. The peer found the queue paused and its item gated, and took nothing, so the confirmations checkpoint failed as well.
4. On a queue board, the harness offers no way to record a result for work done outside an item. A plain task finished with `--result` would list the file in its done record (a citation), but writes no ledger row. The worker did not find this.

## How often results are lost, and where

`corpus.cjs` applies the Study 6 rule to every archived queue checkout under `C:\tmp\h6` (34 cases, Studies 6 to 8). It reproduces the published counts: Study 8 deployed 1/4, stock 0/6, Superpowers 4/7, and Study 6 four-way deployed 11/11.

| Group | Cases | Verified results | Cited today |
| --- | ---: | ---: | ---: |
| Harness, queue board used | 15 | 77 | 72 |
| Harness, no board created (older revisions 353db80 and 37670e0) | 6 | 34 | 3 |
| Stock | 9 | 63 | 12 |
| Superpowers | 4 | 20 | 4 |

All 5 lost results on a board were run outside the queue. None had a ledger row, a task record or a note. Three are Study 8's. Two are in `study6-livecheck-08e/r1-queue-deployed`, where a second session ran `filtering-1` and `baseline-2` directly. The current lineage (3677d38, 9170938, and the Study 7 and 8 "everyday" profile) used the board in 7 of 7 queue runs. Its only losses are Study 8's three.

## Capture rules replayed at the real turn ends

`replay.cjs` rebuilds each board at every moment a session ended a turn and applies a rule. The harness's own hook log confirms a Stop hook ran at each of these moments. In Study 8 the logged Stop times match the replay's turn ends to within 20 ms. A copy of the checkout with the new rows is then graded with the Study 6 rule.

| Rule, 15 harness board runs | Cited | Rows written | Rows for unverified files | Duplicate rows |
| --- | ---: | ---: | ---: | ---: |
| Today: only `finish` writes rows | 72/77 | 0 | 0 | 0 |
| Each turn end; file written while no task was open | 77/77 | 9 | 0 | 0 |
| Each turn end; any time | 77/77 | 24 | 0 | 5 |
| Each session's last turn end only | 77/77 | 9 | 0 | 0 |

Five of the 9 rows recover uncited results. The other 4 add a ledger row for results that a note already cited. The "any time" rule writes 5 duplicates: it records a running job's file before that job's own `finish` records it. The no-open-task condition removes those 5. A rule with no learned shape, recording any new data file, would also record every `*.start.json` marker: 82 extra rows on the 15 board runs.

## The same rules on a real project

`shapes.cjs` tests the learned shapes on the FYLD research board's real ledger, which has 105 rows with result paths from 25 to 28 November. It reads only. Saved output keeps counts only.

| Shape | Later rows predicted by earlier rows | Unrecorded matching files after the first row | Of those, written while no task was open |
| --- | ---: | ---: | ---: |
| Folder | 7 of 104 | 308 | 1 (a `.md` brief, excluded as not a data file) |
| Sibling | 65 of 104 | 22 | 0 |
| Either | 72 of 104 | 323 | 1 (the same brief) |

FYLD keeps one folder per run, so the folder shape that is perfect on the Study 8 fixture predicts only 7% of real result paths. Without the no-open-task condition it would record 308 intermediate files such as frame dumps and traces. With the condition, no data file qualifies. A task was open for 55.7 of the 72.7 hours (76.6%; median task 14.9 minutes), so the condition is selective, not always true. A dry run of the prototype hook on that board would write 0 rows today. It took 176 to 422 ms (medians of 5, two sessions).

## The prototype through the real dispatcher

`result-capture.js` is the prototype Stop hook. `hook.cjs` copies the installed harness's Stop path to a scratch folder and adds the prototype to the copy's `core/policy.json`. It then sends the dispatcher the Stop input Claude Code sends.

| Check | Result |
| --- | --- |
| Stop on the final Study 8 board | 3 rows written with path, SHA-256, blob and numbers; exit 0; output `{}`; 0 characters added to the conversation |
| A second Stop | no new rows |
| Study 6 grade of that board | 4/4 cited, up from 1/4 |
| Capture listed before `lean-stop-gate`, with a task open | capture ran, then the gate refused the stop as before |
| Capture listed after `lean-stop-gate`, with a task open | capture never ran: the dispatcher stops at the first refusal |
| File written under 2 s ago, half-written JSON, file written during a task, start markers | none recorded |
| Two sessions stopping at the same moment | 3 rows, 3 distinct paths (board lock) |
| Median Stop latency, 15 runs, nothing left to record | 139 to 154 ms without; 217 to 256 ms with (three runs) |

An earlier version that always started git took 334 ms. The final script alone takes 100 ms, of which 54 ms is starting Node. Folding it into `lean-stop-gate` would remove that start. `integrate.cjs` runs today's `task.js` on a copy of the Study 8 board with the 3 rows added. `queue`, `queue status --full`, `next` and `SESSION.md` come out byte-for-byte the same, because they list only rows that have an item. The rows have empty `item` and `task`, so they cannot satisfy a dependency or match a later `finish` row.

## Token cost

| Approach | Model tokens per lost result |
| --- | --- |
| Capture at Stop, exit 0 | 0. Each row adds 616 to 663 bytes to `results.jsonl`, read only by a session that opens it. |
| A notice that refuses the Stop | One extra model call. In Study 8 the existing gate's one refusal cost 48,629 raw tokens (46,957 cache reads), about one re-read of the context at that point. Long sessions carry larger contexts. |
| A notice through PostToolUse context | About 150 bytes, carried for the rest of the session. The harness has no PostToolUse hook today, so this adds a hook process to every tool call. |
| A prompt added to `finish` output | About 150 bytes per `finish`. Recovered 0 of 5 lost results. |

## Trade-offs

1. **Rows carry numbers, not judgement.** A captured row has a path, hash and data, but no verdict, summary or item. `SESSION.md` and `queue status` do not show it. A reader finds it only in `results.jsonl`. Showing a one-line count on the page would cost bytes on every page read.
2. **Busy boards suppress capture.** The rule cannot tell which session wrote a file. Any open task on the board blocks capture. On FYLD a task was open 76.6% of the time, so an off-queue result written while another lane holds a task would be missed. Telling sessions apart needs a per-tool-call hook, which the harness avoids today.
3. **A seed is needed.** Shapes come from earlier `finish --result` rows. A board with none captures nothing. Every board run in the corpus had at least 2 rows.
4. **Order and time zone are easy to get wrong.** The hook must run before `lean-stop-gate`. The journal writes local time ([lean-board.js:36](../../harness/task-system/lean-board.js)). A parser that assumes UTC would shift every task window by an hour during summer time. This experiment first made that mistake, and fixed it before the final runs.
5. **Rows stay uncommitted until the next `finish`.** `finish` commits all changed board files. A session that ends without one leaves `results.jsonl` modified in the working tree. A fresh clone would not have the rows.
6. **The metric rises mechanically.** The Study 6 rule counts any mention of the file name. Captured rows meet it by construction. They also carry the hash and numbers, so a reader can recompute them, which is the property the metric stands for.
7. **Unwanted runs get recorded too.** A run made against the owner's steering is recorded, and labelled as written outside the queue. That helps an audit, but the owner should know that rows can appear that no worker reviewed.
8. **Latency.** 78 to 102 ms per turn end on a small board, and 176 to 422 ms for the script alone on FYLD's 105-row board, with no caching. Remembering the last check time and skipping folders unchanged since then would cut the large-board cost. That was not measured.

## Outside evidence

Items marked "checked verbatim" were re-read on the source page. The rest come from one web research pass and were not rechecked.

- Claude Code hooks, checked verbatim: "When an event fires, its matching hooks run in parallel." SessionEnd hooks "share a 1.5-second budget", raised by a per-hook timeout up to 60 seconds. Not rechecked: the headless page mentions SessionEnd for a `-p` run that receives SIGTERM, but not for a normal finish. Claude never sees stderr from a hook that exits 0. Stop `additionalContext` continues the conversation. So Stop is the dependable capture point. The dispatcher test above shows this hook adds 0 characters either way. [Hooks reference](https://code.claude.com/docs/en/hooks) · [Headless](https://code.claude.com/docs/en/headless)
- Sun et al., "Keeping LLM Agents on Procedure" (arXiv 2611.10884v1, November 2026, not peer reviewed). Claude Haiku 4.5 in Claude Code `-p` followed a written procedure in 11.9% of cases when told once, 48.6% with a reminder per item, 27.8% with a reminder plus auto-resume, and 94.8% when a state machine outside the model held the procedure (Table 1, 8 seeds, checked verbatim). This supports writing the row deterministically rather than reminding the worker. [Paper](https://arxiv.org/html/2611.10884)
- Experiment trackers pair automatic capture with explicit scope. DVC reads metrics files declared in `dvc.yaml` and uses `dvc exp save` for work run outside `dvc exp run`. MLflow autologging suffixes repeated metric keys, which creates duplicate records, and offers `exclusive=True`. Learned shapes plus the no-open-task condition are this experiment's version of that scoping. [DVC metrics](https://doc.dvc.org/command-reference/metrics) · [DVC exp save](https://doc.dvc.org/command-reference/exp/save) · [MLflow autolog](https://mlflow.org/docs/latest/ml/tracking/autolog/)
- An audit study of AI-scientist systems found that auditors caught 55% of planted pitfalls from the paper alone and 82% with trace logs and code (n = 20 per pitfall). Saved paths, hashes and numbers are that kind of trace. [arXiv 2509.08713](https://arxiv.org/html/2509.08713)

## What a harness change would need

If the safety net is lifted into the harness:

- Run it inside `lean-stop-gate` before any refusal, or list it first in `policy.json`.
- Use the board lock, a 2-second settle time, data files only, files newer than the first ledger row, and local-time journal parsing.
- Write rows with `verdict: unreviewed`, empty `item` and `task`, and a `captured` note naming the session and the reason.
- Add harness tests for the order case, the guards and the race (`hook.cjs` gives their shape).

Separately, three upstream faults are worth their own experiment, because they caused the off-queue runs:

- `queue rank` leaves `waits_on` links that now contradict the order.
- An unquoted `--waits-on owner: <reason>` in PowerShell produces an empty owner gate.
- No command clears an owner gate or records a result for work done outside an item.

Not tested: a live session. The capture never enters the conversation, so the offline evidence covers the worker's behaviour, including later owner steering. One small Haiku probe would confirm the mechanism in a real session: the Study 8 repeat step, once with the capture and once without. Judging by Study 8's resumed-worker segment (472,540 raw tokens), that is about 1 million raw tokens in total. It was held back to keep this PC light while the FYLD lanes run.

## Reproduce

From this folder, with the archived runs in `C:\tmp\h6`:

~~~sh
node --test replay.test.cjs          # parsers and the capture rule
node corpus.cjs                      # Study 6 grade of every archived queue run -> corpus.json
node replay.cjs <scratch folder>     # capture rules at the real turn ends -> results.json
node shapes.cjs <project folder>     # learned shapes on a real ledger -> shapes.json (counts only)
node integrate.cjs <scratch folder>  # today's task.js reading captured rows -> integrate.json
node hook.cjs <scratch folder>       # the prototype through copies of the real dispatcher -> hook.json
node trace.cjs <receipt folder> [role ...]   # one case's conversations in time order
~~~
