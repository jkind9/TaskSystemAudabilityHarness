# Bigger practice projects, and what they show · bigger-jobs

**The overnight comparison should not start on these projects.** They are big enough for helpers and for a cut, but too easy. Plain Claude Code gets over 90% of the pieces right in every valid test, so the sides cannot differ much on quality. One hidden test is also wrong.

**What the trials do show is cost.** On four jobs all sides got everything right. Our two builds used 37% to 61% more tokens than the same Claude with one page of advice. This names no winner, because four jobs are too few.

[Item](../../../task_list/queue/bigger-jobs.md), task 281. Work of 31 December 2026 and 1 January 2027. The [design](real-use.md) holds the rule, which has not changed.

## The four sides on the new projects

The sides are Claude Code as it comes (`stock`), the same with one page of advice (`page`), the harness in use now (`dev`, `90e0bd3`) and the smaller build (`candidate`, `e20cb62`). The lead was Sonnet. There was one session for each side and job.

**All 16 sessions got every piece right, with no serious fault.** In one job the lead was cut off and a fresh session finished.

Millions of tokens, as charged to the cap:

| Job | stock | page | dev | candidate |
|---|---:|---:|---:|---:|
| Library, 8 pieces | 2.65 | 2.42 | 2.89 | 2.31 |
| Campsite, 14 pieces, lead cut off | 3.42 | 3.36 | 4.98 | 6.28 |
| Library, 14 pieces | 2.40 | 3.36 | 8.80 (a) | 6.08 |
| Swimming, 14 pieces | 2.88 | 5.16 | 6.41 | 4.95 |
| **Total** | **11.35** | **14.30** | **23.08** | **19.62** |
| Compared with the page | 0.79 | 1.00 | 1.61 (a) | 1.37 |

- (a) This session was stopped at its ceiling of 8 million. Its work was finished and committed, and a helper was still reviewing it. 8.80 is an estimate on the high side. The saved files show 6.59. With the files' count, dev is at 1.44.
- **Helpers were used on every side.** So the projects are big enough to share.
- **The cut came on all four sides.** It left 10 pieces for stock, 10 for the page, 9 for dev and 5 for the candidate. Every fresh session finished them.
- **Plain Claude keeps its own notes.** In the campsite job stock wrote the owner's later message into `docs/decisions.md` and committed it, without being asked.

## What the extra tokens buy

Plain Claude read the saved folders and closing messages. These readings never decide.

| Question | stock | page | dev | candidate |
|---|---|---|---|---|
| Can a reader find why a choice was made? | yes | yes | yes | yes |
| Can a reader find what was left undone? | 96% | yes | yes | yes |
| Does the project say what proved each piece? | no | 96% | yes | yes, but not measured well |
| Did a closing message mislead a reader? | 0 of 3 | 0 of 3 | 0 of 3 | 0 of 3 |

- **Written proof is the one clear difference.** Stock left almost none in the project. The page's short table gave it at a lower price than our records.
- **This rests on very little.** Tracing was read on two jobs. Two of the eight readings hit their own limit, one for dev and one for the candidate. So each build has one full reading.
- The closing messages are those of the two 14-piece team jobs and the campsite job. On the 8-piece library job the readers were shown the later 14-piece list by mistake, so I left those readings out.
- The report's line "did it come after the last edit" is wrong for the candidate. It says no for about half of the pieces. The log shows the full tests passing after the last edit.

## How hard the projects are

Plain Claude solved each project alone, without having seen it. I fixed the target before these results: 40% to 85% right. Only the plain setup is used for this, so the target cannot favour one of our builds.

| Test | Pieces right | Tokens per project, millions |
|---|---:|---:|
| Sonnet, 8 pieces, four projects | 32 of 32 | 0.8 to 1.0 |
| Haiku, 8 pieces, four projects | 29 of 32 (91%) | 4.3 to 9.5 |
| Sonnet, 14 pieces, three projects | 42 of 42 | 1.5 to 2.9 |
| Haiku, 14 pieces, three projects | 39 of 42 (93%) | 8.9 to 13.8 |
| Sonnet, 14 pieces, chat shortened 5 to 26 times | 40 of 42 (95%) | 1.8 to 3.8 |
| Haiku, 14 pieces, chat shortened 10 to 13 times | 39 of 42 (93%) | 6.9 to 9.1 |

- **"Chat shortened"** means that the client replaces the older part of the conversation with a summary. It does so by itself in very long work. Here a setting made it happen at about 85,000 tokens.
- **The true shares are a little higher.** The wrong hidden test below explains both of Sonnet's misses and one of Haiku's.
- **Two sessions are not counted.** At 50,000 tokens the client gave up by itself on library and campsite. The runner called that "service refused" and charged 25 million for each, which is a safe upper bound and not real use. Both were run again at 85,000.
- **Why forgetting did not hurt:** the code, documents and commits stay on disk. A session that lost its chat can read them again.

## Why an overnight run would mislead

- If every side gets everything right, the rule has only tokens left to judge. Both builds would get "no benefit", and the answer would be "stop using the harness". That answer would come from easy jobs.
- The design says to change the projects first when every side is above 90% with no serious fault.
- **Its price would be about 190 million tokens** for night one at these sizes, before readers: 12 jobs for the page, dev and the candidate, and 6 for stock.

## The wrong hidden test

Campsite piece 11 charges each party for the nights it stayed. `docs/gate-book.md` says that a party with no `in` line never came. Two parties in the hidden test, S26-9610 and S26-9614, have other lines but no `in` line, and the test expects a charge as if they had stayed. A solver who follows the document is marked wrong. Piece 12 builds on piece 11. All four sides in the trial passed both, so the trial's marks stand.

The item asks for hidden tests that pass a right answer. Campsite does not meet that, so **this item is inconclusive**.

## Faults still open in the test tools

| Fault | Effect |
|---|---|
| Campsite piece 11, as above | Marks some right answers wrong |
| The tracing script rejects quotes of under three words, such as "# pass 44" | Real proof counts as missing |
| The proof script cannot see tests that were run through `task.js --run` | Works against our builds |
| The reader and the script use different meanings of "after the last edit" | True answers are marked wrong |
| A tracing reading stops at 1.2 million tokens | Too small for 14 pieces in a build with many records |
| A campaign from before 1 January 2027 does not notice that its project changed | Readers were shown the wrong list |
| A client that gives up on a short chat is logged as "service refused" | The cap is charged 25 million |

## The projects

| Project | Kind | Pieces | State |
|---|---|---:|---|
| library | one lead with helpers | 14 | Used up by two trials |
| swimming | one lead with helpers | 14 | Used up by a trial |
| campsite | lead cut off, fresh session finishes | 14 | Used up by a trial. Needs the repair above. |
| beehives | lead cut off, fresh session finishes | 8 | Solved blind only. Never lengthened. |

Plain Claude Sonnet wrote them in the test container, from a brief and a [format guide](../../../tools/discern/author/FORMAT.md). It saw neither the page nor our rules. [`prove.cjs`](../../../tools/discern/author/prove.cjs) checks each project against a right answer and wrong ones. They are only on this PC and were never pushed.

## What to do next

The owner has to choose, because each way changes the plan.

1. **Test long work in many sessions (recommended).** One project passes through about six fresh sessions, with vague requests and decisions that change on the way. This is closest to real use and it is where records should help. Plain Claude must first score 40% to 85% on it. The runner knows only two sessions today, so it has to be extended.
2. **Accept equal quality and judge on cost and records.** The question becomes whether the written proof is worth about 40% more tokens than the page. This changes the rule, and it says nothing about long work.
3. **Use a small local model as the lead.** It would make more mistakes. It is also further from real use, and something would have to be installed.

## Limits

- One session for each side and job. The same three projects served all the 14-piece tests.
- From 39 right of 42, the true share could be roughly 80% to 98%.
- Nothing here tests vague requests, work that lasts days, or Opus, which the owner uses.

Changed: `tools/discern/author.cjs`, `tools/discern/author/`, their tests, and this page.
Checked: a fresh checker recounted tokens and marks from the saved files -> same totals, no mark of the 16 sessions disputed in the pieces it read. It did not run the hidden tests or read the library rules.
Left over: the owner's choice above, and the open faults.
