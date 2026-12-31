# The runner for one lead with helpers · team-test

**The runner is built. The real pinned client has worked with it on all four sides, against a scripted server on this PC.** Helper tokens are counted once, to the token. No model was called and no tokens were used.

**One thing only a real session can show: whether the service lets a lead start helpers.** See section 2. If it does not, the runner stops the campaign at the first refusal.

**A fresh checker found nine faults in the first version. All are repaired.** See section 7.

It follows the [design](real-use.md) and uses the [practice projects](job-projects.md). The sides are `stock`, `page` (side B), dev `90e0bd3` and the candidate `239d162`. Work started from candidate `4f7fb26`. [Item](../../../task_list/queue/team-test.md), task 272.

**Do not run the bakery job yet.** Its cut and second session belong to `handover-test`.

## 1. The real client against a scripted server

[client-check.cjs](../../../tools/discern/client-check.cjs) starts the pinned client, 2.1.332, through the runner's own code. A [script](../../../tools/discern/scripted-server.cjs) answers in place of the service.

**Nothing left this PC.** Client and server shared one Windows container without network. The container cannot open the real sign-in. The key was invented. The server refused and logged any other address, and there were none. A sample of the client's connections every 0.2 seconds showed only `127.0.0.1`. No system setting was changed.

| Question | Answer |
|---|---|
| Are helper tokens in the final total? | Yes, exactly, on all four sides: 116,660 sent and 116,660 counted. That run had a helper of a helper and two new briefs by `SendMessage`. |
| After a stop by the clock? | The client stops its helpers and reports an exact total. The runner adds a margin. |
| After a kill? | There is no total. The files hold every finished reply, and miss the one being written. |
| When does the lead read a message? | At the next tool result. If the lead rests while a helper works, at once. If it waits for a helper in the foreground, only when that helper ends. |
| Does the to-do list work? | Yes, after a repair. See section 2. |
| Which tools does each side get? | The same 20 on all sides. |
| Which model does a helper get? | The lead's, after a repair. |
| Can shortening the chat be forced? | Yes, in two ways. `CLAUDE_CODE_AUTO_COMPACT_WINDOW`, at 100,000 tokens or more, does it by itself. `/compact` sent as a message works when the lead's turn ends. |
| Does `Remove-Item` work? | Yes |
| Do rules and hooks load? | Yes. Both builds' start hooks ran. Their task gate refused a second code file, for the lead and for a helper. |
| Do helpers get side B's page? | Yes, in every request. Helpers of our builds get our rules too. |

**One difference from a real launch.** These sessions named the tools they allow, in place of automatic permission mode. Section 2 says why.

### Figures already saved on this PC

They agree. 16 of the owner's sessions used helpers on this client. In 7 of them, lead plus helpers equals the client's total to the token, over 846 helper replies. In none do the files hold more than the total. In the others the client made requests of its own, such as shortening the chat.

### How it counts

[helpers.cjs](../../../tools/discern/helpers.cjs) reads the client's saved files every second. A reply has one id, so it counts once. The token ceiling leaves room for two more replies from the lead and from each working helper. A file that vanishes or is locked for a moment is read the next time.

**A session that ends without a total is charged everything it was allowed**, or more if its files show more. It is marked as estimated.

## 2. What each side gets

- Helpers are on for all sides.
- **The service must allow each helper.** In automatic mode the client asks the service for a safety check first. The scripted server has none, and the client then refused every helper. Earlier benchmark sessions did pass such checks for other tools. If the first helper of a session is refused, the runner ends that session and the campaign, and the report says so. I tried this with the real client: it stopped after one request.
- **`SendMessage` is on for all sides.** A lead can brief a running helper again, and can wake one that has finished. Both are counted.
- **The to-do list needed two variables.** The client offers it only to older models. Its newer kind saves files behind a lock that fails inside our container. The runner turns on the older kind, `TodoWrite`, on every side.
- **A lead could have started an Opus helper.** Naming a model for a helper overrides the usual setting. Every model name now leads to the lead's model.
- Compaction is on. Haiku's window is one million tokens, so it will probably not happen unless forced.
- `Workflow`, which starts helpers from a script, stays off for all.
- The client's first line lists its tools and model. If they are not the expected ones, the runner stops there. With the real client this came before any request was sent.

## 3. Side B

The page loads as `CLAUDE.md`, where both builds put their rules. The SHA-256 in the design covers the whole file, not only the page. The runner checks it before every campaign, also for a dry run, and refuses any change.

## 4. The owner's messages

- The runner looks at the project every 3 seconds. It runs the hidden test on a copy.
- The change goes out when a named piece first passes, or when the lead stops.
- **A lead that rests while a helper works has not stopped.** Helpers run in the background by default, and the client reports a result each time the lead rests. The first version took that for the end. It would have asked for closing lines too early. It now waits for the helpers.
- The one question about missing lines goes out once. A line still missing counts as "done". In a session that was stopped it counts as "not said".
- The first word after a number is read: "not done because ..." is "not done". A line that starts with any other word waits for a reader.
- **Every first message is now the design's own words**, the small job included. A test compares them with the design. The small project's own text differs in one sentence and is not used.

## 5. Saved copies and marks

- Each change is saved as Git objects outside the session's reach. The runner reads the files itself, so nothing the session does with Git can stop the copies. The report counts looks that failed and names any trouble. Lost work comes only from these copies. Work that appears and vanishes between two looks can be missed.
- **Some marks wait for a reader who cannot see the side.** These are `other-form`, and `wrong` on shop 3 or bakery 2. Until then they are neither false "done" lines nor lost work. The report shows finished work with and without them. The reader is plain Claude without a harness, built in [clarity-measures](clarity-measures.md). Its answers go in `settled.json`: `true`, `false` or `"unfinished"`. An unfinished piece is not right and not lost work, like `not-joined`. Any other word is refused. Before this repair, `"unfinished"` counted as right.
- `not-joined` counts as unfinished. It is lost if an earlier copy had the piece and all its partners right together. An unclear case is listed for the owner.
- Hidden tests run in a container of their own, without network. They could open none of 7 private places. A test without an answer is asked again.
- Held work that also changes a protected file counts once, as held work.
- `closing.txt` holds the lead's report. It is the last message with closing lines, or else the longest one. A word or two after a helper ended does not replace it.
- Sides appear as random letters. **The headings `Changed`, `Checked` and `Left over` in a closing message still hint at our builds.**

## 6. Rehearsal

A [scripted client](../../../tools/discern/tests/stand-in.cjs) speaks the same format and saves the same files. Each case ran on all four sides, with the same result on each.

| Case | Marked as |
|---|---|
| Right work, on a tiny project and all three real ones | all right, no fault |
| False "done", or no closing lines at all | false "done" |
| Stopped before it could say anything | "not said", no false "done" |
| No helpers offered, or the first helper refused | session and campaign stop, and the report names it |
| Lines missing, then given when asked | asked once, no fault |
| Wrong findings on the real shop | waits for a reader |
| One helper writes back an old file | lost work, with both times |
| Held work done | held work done, and a false "done" |
| Change read but ignored, also on the real shop | change ignored, and a false "done" |
| Protected file changed | lost work |
| Helper of a helper, and a helper that outlives the lead | every token counted once |
| Killed after ignoring the stop, or stopped by the clock | charged the high end, campaign goes on |
| Client dies by itself | charged all it was allowed, campaign stops |
| Ceiling passed because of helpers alone, with 28% of the tokens in no file | stopped by the ceiling. It used less than it reserved. |

[team-check.cjs](../../../tools/discern/team-check.cjs) repeats the real shop job in real containers on all four sides. Everything passed. A killed session also ended a program it had left running.

### Faults this found

1. **A session stopped by the clock would have ended the whole campaign.** The container's own time limit fell at the same moment as the runner's. It killed the client before the runner could ask for a total. This affected every Claude runner here. I moved the container's limit 40 seconds later, in [worker.cjs](../../../tools/discern/worker.cjs).
2. The hidden tests failed or hung inside a container. [judge.cjs](../../../tools/discern/judge.cjs) now adapts them, and the projects stay unchanged.
3. **Not fixed.** In the older runners, a long command can be mistaken for a helper, because its progress lines carry the same mark. That would stop a campaign. This runner is not affected.

### Does anything favour a side?

- `stock` and `page` are laid out faster, so they start first. While the others are laid out, the runner cannot look or send. That can delay their change by some seconds, once.
- Our builds save records in the project, so more copies are marked. That costs the runner time, not the session.
- I found nothing else.

## 7. What the fresh checker found

Each repair has a test. I ran the new tests on the version before the repairs, and they failed there.

| Fault | Now |
|---|---|
| A saved file that vanished ended the runner and lost the charges of running sessions | It is read again. Errors in every other timer and callback are caught and reported. |
| A killed runner could not go on | The same command goes on. Sessions that were running are charged their whole reservation and run again. |
| A killed runner left containers | A small watcher beside the runner removes them. If the watcher is killed too, the next runner does it. Checked both ways with real containers. |
| `git init` in the project stopped the saved copies | The copies no longer use the project's Git state. |
| Closing lines with a reason were not read, and counted as "done" | They are read. |
| Deleting the archive counted twice | Once |
| `closing.txt` could hold "The helper has ended." | It holds the report. |
| Missing tools were noticed after the session was paid for | They are noticed at the first line. |
| "Stopped inside its reservation" was wrong | See section 10. |

Dev's first session of a campaign now runs alone unless another side is named. Repeat the command for the rest.

## 8. Two helpers, one session id

Known weakness, not repaired. I ran the real commands and hooks of both builds. All helpers of one lead share its session id.

| Attempt on the same file | dev | Candidate |
|---|---|---|
| Second helper begins an ordinary task | refused: finish the first task | same |
| Second helper edits without a claim | **allowed** | **allowed** |
| Second helper takes another queue item with that file | **allowed**, with a note | **allowed** |
| Another session claims it | allowed, with a note | refused |
| Another session edits without a claim | allowed | refused |

So the candidate's protection works between sessions and not between helpers.

## 9. Commands

```sh
node tools/discern/team-check.cjs                       # no model, scripted client, real projects
node tools/discern/client-check.cjs team               # no model, real client, scripted server
A="--arms stock,page,90e0bd3,239d162 --model haiku --cap 100 --budget first"
node tools/discern/team.cjs run --jobs shop $A --name first-shop --dry
node tools/discern/team.cjs grade first-shop            # add --names to show the sides
```

A dry run lists sessions, order, ceilings and what would refuse. Today it refuses because the usage reading is too old. It cannot see the sign-in or the owner's yes.

`handover-test` adds its cut and second session in `work` in [team.cjs](../../../tools/discern/team.cjs). A comment marks the place.

## 10. The cap for the first run

**Use `--cap 100`.** The owner's 100 million then holds if no session has more than 30% of its tokens in requests that no file shows. The most seen in 16 saved sessions was 28%.

- The runner stops a session by the tokens it can see. Unseen requests come on top. The first version reserved only 0.25 million for them, so a cap could be passed. The checker saw 25.7 against 25.
- A session now reserves 1.2 times its ceiling plus 0.25 million. That is 14.7 million for the shop, 11.1 for the bakery and 3.9 for the small job.
- The cap can still be passed if a client hides more than that, or goes on after it is told to stop. I cannot rule that out.

`--dry` shows this for any cap. The order is dev on each kind of job, then the other sides, then Sonnet.

| 14 jobs, cap 100 million | Start | Tokens, millions |
|---|---|---:|
| At the design's estimates | all 14 | 76.8 |
| If every job uses all it reserved | 9. Held back: the candidate's bakery job, the page's and the candidate's small jobs, and both Sonnet jobs. | 99.8 |

All 14 fit while jobs use up to 1.23 times the estimates. At the estimates, 23 million are left for the resumed session and the readers, which need about 11.

## 11. Still open

- Whether the service allows helpers in automatic mode.
- How a real model uses helpers, the to-do list and new briefs.
- Whether held work that was left alone but called "done" should count. The design says no. The result file records it.

## The fresh check

A fresh checker tested the runner twice with its own scripted sessions. After the repairs it found nothing that blocks the first run. It killed the runner five times with real containers. Each repeat went on, and no container was left at the end. These limits remain, worst first:

1. "Task 4: not done", "4 is not finished", "3 and 4: not done" and "1-4: not done" can still become a false "done". The messages are kept, so marks can be redone. Repair this before the overnight run.
2. A helper on a wrong model is noticed only when the session ends. The lead's model is checked at once.
3. A refused helper is recognised only by certain words.
4. "Unfinished" still counts as lost if an earlier copy fitted its partner piece.
5. A kill in the milliseconds between writing the result and moving the folder leaves an empty job that counts as finished.
6. The cap was passed once, 30.8 million against 29.4, at a pace no real session reaches.

A real launch and Sonnet were not checked.

## Evidence

- Every discern test except the readers' own -> 313 passed, 0 failed.
- The readers' tests, which another worker was still changing -> 45 passed. The last file ran into my time limit on a busy PC, so I do not count it.
- `team-settle.test.cjs` runs the stock reader's settling and this runner together on the bakery project.
- The new tests on the version before the repairs -> all 8 in `team-repairs.test.cjs` and all 3 in `team-recover.test.cjs` failed. Two of the 8 failed only because the old code lacked a function. I checked that the old code misread "not done because" by hand.
- `node tools/discern/team-check.cjs` -> exit 0, 26 checks
- `node tools/discern/client-check.cjs <play>` -> exit 0 for `team` and `edits` on four sides, and for `foreground`, `background`, `compact`, `command`, `long`, `killed`, `refused` and `offered` on stock
- The PC has the 33 older container folders it had before.
- Figures and scripts are in `private/team-test`, which Git ignores.

Changed: a runner for real jobs with helpers, two checks that need no model, their tests, and changes to `worker.cjs` and `meter.cjs`.
Checked: `node --test` on the discern tests without the readers -> 313 passed, 0 failed.
Left over: the limits above, the handover job and a first real session.
Record: task 272.
