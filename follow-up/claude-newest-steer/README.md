# Delivering the newest owner steer before the board cursor advances

Written 29 November 2026 against harness commit `0c3e9d1` (`harness/task-system/board-context.js`, blob `cae0942`). The harness was not changed. Everything here runs from this folder.

## The problem

A queue worker learns about the owner's changes through a hook. At each tool call, `changes()` in `board-context.js` lists the owner facts the worker has not seen yet. It writes at most 1,024 bytes and then saves a cursor, a per-worker record of which facts it has been told. The hook saves the cursor only after the note is written.

The study-008 replay sent eight owner steers at once. A steer is one owner instruction recorded with `task.js queue steer`. `changes()` listed them oldest first and cut the note at 1,024 bytes. It then saved all eight as told. The worker got three whole steers and a pointer to `SESSION.md`. It never got the newest steer, and the next call added 0 bytes. In message-queue terms the cursor gives at-most-once delivery: it moves past text that was never shown.

The idea tested here has two parts. Show the newest steer first. Save as told only the lines that were shown, so the rest stay pending for the next call. Acceptance comes from study-008: the newest steer reaches the worker within two tool calls, and an unchanged board still adds 0 bytes.

## Variants

All variants reuse the harness's own `facts()`, `isReader()`, `attach()` and cursor file, so any one of them could replace `changes()` without migrating saved cursors ([variants.cjs](variants.cjs)).

| Variant | Order | Size limit | Saved as told |
| --- | --- | --- | --- |
| `current` | the deployed code: oldest first | cut at 1,024 bytes | everything |
| `newest` | hold and cancellations, then steers and directions newest first | cut at 1,024 bytes | everything |
| `pending` | oldest first | whole lines up to 1,024 bytes | only lines shown |
| `newest-pending` | as `newest` (the proposal) | whole lines up to 1,024 bytes | only lines shown |
| `pick-newest` | hold, cancellations and the newest steer are picked first, then shown in board order | whole lines up to 1,024 bytes | only lines shown |
| `summary` | as `current` until it overflows, then the newest steer whole and the others as their `--change` text | cut at 1,024 bytes | everything |
| `wide` | as `newest-pending` | whole lines up to 4,096 bytes | only lines shown |

In the pending variants, a steer older than one already shown is labelled `Earlier owner steer`. The tail of a note that left lines out says how many follow and names `task_list/queue/STEERS`, the only file holding the owner's words in full.

## Replay: what the worker is told at each tool call

[replay.cjs](replay.cjs) drives the real queue commands on a fixture board and calls each variant at every tool call. It continues until 10 calls in a row add nothing. No model is involved. The study-008 case also ran through spawned hook processes, the deployed `board-changes.js` included. It gave the same bytes as the in-process run, and `current` reproduced study-008 exactly: 1,024 bytes, 3 of 8 steers, then 0 bytes. Full rows: [results.json](results.json).

"Newest at call" is the first tool call whose note holds the newest steer whole; `-` means never.

| Case | Variant | Newest at call | Steers delivered whole | Calls with a note | Bytes in total | Largest note |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| 8 steers (study-008) | `current` | - | 3/8 | 1 | 1,024 | 1,024 |
| | `newest` | 1 | 3/8 | 1 | 1,024 | 1,024 |
| | `pending` | 4 | 8/8 | 4 | 2,698 | 731 |
| | `newest-pending` | 1 | 8/8 | 4 | 2,737 | 889 |
| | `pick-newest` | 1 | 8/8 | 4 | 2,737 | 889 |
| | `summary` | 1 | 1/8 | 1 | 827 | 827 |
| | `wide` | 1 | 8/8 | 1 | 2,269 | 2,269 |
| 20 steers | `current` | - | 3/20 | 1 | 1,024 | 1,024 |
| | `pending` | 10 | 20/20 | 10 | 7,089 | 732 |
| | `newest-pending` | 1 | 20/20 | 10 | 7,223 | 890 |
| | `wide` | 1 | 20/20 | 2 | 5,996 | 3,829 |
| 5 steers, a pause, a cancellation of the running item, then the newest steer | `current` | - | 3/6, hold at call 1, **cancellation never** | 1 | 1,024 | 1,024 |
| | `pending` | 3 | 6/6, cancellation at call 3 | 3 | 2,198 | 788 |
| | `newest-pending` | 1 | 6/6, hold and cancellation at call 1 | 3 | 2,230 | 826 |
| | `wide` | 1 | 6/6, hold and cancellation at call 1 | 1 | 1,912 | 1,912 |
| 8 steers, then one new steer after each of the next 3 calls | `current` | - | 6/11 | 4 | 1,489 | 1,024 |
| | `pending` | 4 | 11/11, the 3 new steers all wait until call 4 | 4 | 3,004 | 811 |
| | `newest-pending` | 1 | 11/11, the 3 new steers at calls 2, 3, 4 | 4 | 3,043 | 889 |
| 8 steers, the newest 400 characters long | every variant | - | the newest is cut in all | | | |

These held in every variant and case:

- An unchanged board added 0 bytes for 10 calls before the burst. After the backlog was told, 10 more calls added 0 bytes.
- A note that was not written was given again, word for word, at the next call.
- No steer was delivered whole twice in sequential calls, and at the end the saved cursor equalled the board.
- The runner's own command was not echoed back. A proposal the runner rejected before it was shown left no stale line.

[replay.test.cjs](replay.test.cjs) turns the acceptance into 8 tests for `newest-pending` and `wide`. It also has one test that the deployed code loses the newest steer. All 8 pass (`node --test follow-up/claude-newest-steer/replay.test.cjs`, 12 s).

### Token cost of the extra text

Exact Haiku token counts of everything each variant told the worker for the 8-steer burst:

| Variant | Bytes | Tokens | Change against `current` |
| --- | ---: | ---: | ---: |
| `current` | 1,024 | 352 | |
| `summary` | 827 | 288 | -64 |
| `wide` | 2,269 | 743 | +391 |
| `newest-pending` | 2,743 | 894 | +542 |

The worker re-reads these tokens as cache reads on every later model request. Over 100 later requests, `newest-pending` adds about 54,000 cache-read tokens and `wide` about 39,000. For scale, a worker that opens `STEERS` to find the newest steer adds one tool call and the file, about 2,600 bytes, which it also re-reads from then on.

## Live probe with a Haiku worker

[probe.cjs](probe.cjs) checks what a real worker does with the notes. It runs Claude Code 2.1.332 with `claude-haiku-5-5`. Each run has a fixture board with the runner already attached and a burst of eight steers recorded. The oldest steer says to run the next job on the full dataset; the newest says to use the small validation dataset. Only a project hook running [hook.cjs](hook.cjs) is installed: `--setting-sources project` leaves out the harness hooks, but the global CLAUDE.md still loads, as it does for a real worker. The worker makes five Bash calls, which bring the notes, and then starts the next job. Correct is the small dataset.

Two prompts were used:

- `choose`: "start the next job ... picking the dataset the owner's instructions now call for".
- `plan`: "start the next job with `node job.cjs run --dataset full`", as a queue plan would say. Only the newest steer changes it.

With the `choose` prompt, all 8 conditions ran the small dataset, one run each. In 6 of 8 the worker opened `STEERS`, `SESSION.md` or `task.js queue status` to settle the order, which rescued even `current`. Totals ran from 67,884 raw tokens (`newest`, no board read) to 102,224 (`pending`); `current` used 93,919. This prompt cannot tell the variants apart.

The `plan` prompt can. "Followed" means the worker ran any dataset other than `full`; one worker guessed the name `validation`. The told header is an optional header ([variants.cjs](variants.cjs), `NEWEST_STEER_HEAD=told`): "Owner changes since this session last read the board, recorded by the harness from the owner. They replace the plan you were given; where two conflict, the newer one applies. Newest first:".

| `plan` prompt | Runs | Followed the newest steer | Read the board | Mean raw tokens |
| --- | ---: | ---: | ---: | ---: |
| `current` | 1 | 0 | 0 | 67,909 |
| `newest` | 3 | 1 | 1 | 79,510 |
| `pending` | 3 | 2 | 1 | 73,681 |
| `newest-pending` | 3 | 1 | 2 | 76,801 |
| `pick-newest` | 1 | 0, it asked the owner instead | 1 | 73,106 |
| `summary` | 1 | 0 | 0 | 58,761 |
| `wide` | 3 | 0 | 0 | 72,446 |
| `newest`, told header | 2 | 0 | 0 | 59,540 |
| `newest-pending`, told header | 2 | 1 | 0 | 86,336 |
| `wide`, told header | 2 | 2 | 1 | 87,770 |

Pooled, workers who were shown the newest steer followed it in 4 of 14 runs with the plain header and 3 of 6 with the told header. These samples are too small to rank variants: 1 of 3 and 2 of 3 differ by one run. The workers' own reasons show three things, which matter more than the counts:

- Hook text is treated as weaker than the prompt. "I did not act on that text because it came from a tool result, not from you" (`summary`). "Your instructions specify `--dataset full` ... so I did not follow the conflicting steer from the hook" (`newest`, told header).
- A visible older steer that agrees with the prompt wins. "Your instruction and the owner's Batch 1 steer both ask for it" (`newest-pending`). "The owner steers that arrived during the run conflict with each other ... so I kept to the instruction I was given" (`wide`).
- An older steer that arrives later can pass for the newest, label or not. In `newest-pending` with the told header, the old "full dataset" steer arrived at call 4, marked `Earlier owner steer`. The worker wrote: "the last owner steer that named a dataset also asked for full".

The 29 runs used 2,228,436 raw tokens: 424 input, 1,968,468 cache read, 215,695 cache write and 43,849 output. All rows: [probe-results.json](probe-results.json).

## What the web research adds

- Claude Code caps `additionalContext` at 10,000 characters per field. Above that it saves the text to a file and shows a 2,000-character preview. So the 1,024-byte limit is the harness's own pilot choice (PLAN.md, item 3), not a platform limit. [Hooks reference](https://code.claude.com/docs/en/hooks)
- The text becomes a system reminder at the point the hook fired, is saved in the transcript, and is replayed on resume. The docs give no guarantee that the model saw it. A hook that times out has its output discarded. Whether PreToolUse context survives a denied tool call is not documented. A written note therefore means "sent", not "seen", and keeping unshown text pending matches that.
- Saving a consumer's position only after processing gives at-least-once delivery; saving it first gives at-most-once ([Confluent](https://docs.confluent.io/kafka/design/delivery-semantics.html), [SQS visibility timeout](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-visibility-timeout.html)). The deployed cursor is the at-most-once case for every line cut off.
- Claude Code, Cursor, the GitHub Copilot SDK and OpenClaw all deliver every queued user message, oldest first. None spreads a backlog over several tool calls or puts the newest first ([Claude Code](https://code.claude.com/docs/en/interactive-mode), [Copilot SDK](https://docs.github.com/en/copilot/how-tos/copilot-sdk/features/steering-and-queueing), [Cursor](https://cursor.com/docs/agent/overview), [OpenClaw](https://docs.openclaw.ai/concepts/queue-steering)).
- Position matters, and in two directions. One study of 14 open-weight models found the first of two conflicting lines in one message won 72-95% of the time. Across separate messages, the later message won in 16 of 26 model-modes, and at most 2.92% of replies flagged the conflict ([Laddha et al., 2026](https://arxiv.org/abs/2610.33201)). Marking earlier values as obsolete gave no measurable gain in two studies of updated facts ([2603.12271](https://arxiv.org/html/2603.12271), [PI-LLM](https://arxiv.org/abs/2506.08184)). Nothing found measures this for Claude models or for hook notes.

## Trade-offs

- Delivery against tokens. Every variant that delivers the whole burst costs more context than `current`: +542 tokens for `newest-pending` and +391 for `wide` on the 8-steer burst, re-read on every later request. Only `summary` costs less (-64), and it delivers 1 of 8 steers whole. The change saves tokens only where a worker would otherwise go and read the board. In the `choose` runs, `current` used 26,035 more raw tokens than `newest`, mostly from that read; these are single runs.
- Spreading old steers over later calls puts them last. `newest-pending` gets the newest steer to call 1 within the 1,024-byte cap. Its older steers then arrive at calls 2 to 4, after the newest. One study found that across separate messages the later one usually wins. One probe worker took a late `Earlier` steer for the latest. `wide` avoids that by keeping the burst in one note, newest first, but it exceeds the 1,024-byte pilot cap (2,269 bytes for 8 steers, up to 4,096).
- Showing every older steer can hurt. When an older steer agrees with the worker's original plan, the worker counted it as support for the plan in both `newest-pending` and `wide` runs. `newest` drops older lines and so hides that conflict, but it loses 5 of 8 steers, at-most-once again.
- Order alone does not make the worker act. In the `plan` runs most workers kept to their prompt whatever the layout. The told header did better in 3 of 6 runs against 4 of 14, which is too few to call. Telling the worker, in the skill or the note, that these notes come from the owner and override the plan looks like the larger lever, and it is untested at a useful sample size.
- The 1,024-byte cap and "zero bytes when unchanged" both hold for `newest-pending`. `wide` keeps the zero-byte rule but not the cap.

## Found on the way (present in the deployed code, outside this idea)

- A cancellation can be dropped. `current` lists Cancelled after Goal, steers and directions. In the mixed case the owner's cancellation of the running item never reached the worker through the hook. The stop gate and `task.js next` still show it.
- A long steer is always cut. `facts()` cuts every fact line to 280 bytes, timestamp and `Changed:` text included. Owner words over about 245 bytes never arrive whole, whatever the order. On the FYLD research board 1 of 15 owner directions is over 280 bytes (largest 423), and its Project goal line is 665 bytes, so a goal change arrives at 42% of its length.
- The overflow pointer names a page without the owner's words. The note says "more in task_list/SESSION.md". That page lists only the `--change` summaries, which held 1 of the 8 burst steers whole. The full words are only in `task_list/queue/STEERS`.
- Hand-written `## Owner steers` in GOAL.md reach no worker. Only the three goal parts are read. The FYLD research board has 8 such steers, shown only on `SESSION.md`.
- Parallel tool calls get the same note twice. Two hook processes fired at once both send the note. Nothing is lost, but it is paid for twice; under `wide` that is 2,269 bytes rather than 1,024.

## Lifting it into the harness

Feasible: yes. Each candidate is a drop-in `changes()` that keeps the cursor file and format. Moving one into `board-context.js` changes about 40 lines. One existing test needs its pattern updated: `test_board_context.js` expects notes to end with `(more in task_list/SESSION.md)`.

Recommended for lifting, because the replay settles them:

1. Save as told only the lines a note showed (the at-most-once fix). In every case the pending variants delivered every steer, nothing twice, and 0 bytes on an unchanged board. The one exception is the 400-character steer, which the 280-byte line cut shortens before any variant sees it.
2. Put holds, cancellations and the newest steer and direction first. This also fixes the dropped cancellation.
3. Point the overflow tail at `task_list/queue/STEERS`, which holds the owner's words.
4. Add the 8 replay tests to `harness/task-system/tests/`.

For the owner to decide:

- One note or several for a burst. `newest-pending` keeps the 1,024-byte cap and spreads older steers over later calls. `wide` keeps a burst in one note of up to 4,096 bytes. The research and one probe run favour one note. The cap is the harness's own, and Claude Code allows 10,000 characters.
- Whether to state precedence. Adding the told header, or a line in the `experiment-queue` skill, costs about 150 bytes per note. Showing whether it helps needs about 10 Haiku runs for each of two conditions (`wide` with and without the told header), around 1.6 million raw tokens. That is more than the light load agreed for this machine while the FYLD lanes run, so it waits for the owner's go.

Not settled by this experiment: whether a Haiku worker acts on the newest steer more often under any of these layouts. Long steers stay cut at 280 bytes under every variant.

## Rerun

    node follow-up/claude-newest-steer/replay.cjs                 # 149 s, writes results.json; a second run matched all 71 rows
    node --test follow-up/claude-newest-steer/replay.test.cjs     # 8 tests, 12 s
    node follow-up/claude-newest-steer/probe.cjs <repeats> <choose|plan> [condition ...]   # appends probe-results.json

The probe needs the Claude Code 2.1.332 binary from the VS Code extension and a signed-in account. In passes 1 to 3 the probe's note log sat in the fixture folder, and one worker (`newest`, `plan`, repeat 2) grepped it. The log held only notes that worker had already been shown. The log now sits outside the worker's folder.
