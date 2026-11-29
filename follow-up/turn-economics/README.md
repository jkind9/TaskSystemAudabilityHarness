# Which turns cost tokens, and two ways to cut them

This folder tests one idea before anything changes in the harness. The question: when the deployed harness uses more tokens than stock Claude Code, which extra turns go to task bookkeeping, planning, implementation or verification? Two treatments are compared separately: a shorter prompt, and fewer bookkeeping turns. Each must keep hidden-test results and handovers as good as the deployed harness.

Everything here was measured offline from saved transcripts, plus deterministic replays of the harness's own scripts. No model was run. The live pilot is specified in [pilot.json](pilot.json) and waits for the owner's go-ahead (see [Why the live pilot has not run](#why-the-live-pilot-has-not-run)). The installed harness was not changed.

## Terms

- **Raw tokens**: uncached input + cache writes + cache reads + output, the Study 8 cost measure.
- **Request**: one call to the model. Claude Code sends one after every batch of tool results, and each request reads the whole conversation again. That is why cache reads are about 90% of raw tokens.
- **Bookkeeping**: a `task.js` call (`begin`, `finish`, `files add`, `queue`, `next`, `adopt`), reading or writing `task_list/`, `SESSION.md` or plan and queue notes, the `experiment-queue` skill, built-in todo tools, and a reply that the harness's Stop hook sent back.
- **Matched case**: the same fixture and repeat run by stock and by the deployed harness, both with complete meters.
- **Merged bound**: the tokens saved if a bookkeeping call moved into a neighbouring request, so its own request disappears but its output stays in the conversation.
- **Removed bound**: the merged bound plus the tool output that later requests would no longer read, as if a hook did the work with no model turn.

## Answer

On 7 matched coding cases the deployed harness used **40.5% more** raw tokens than stock: 9,364,715 against 6,665,575. Bookkeeping requests account for **59%** of that 2,699,140 difference. The deployed worker made 36.5 bookkeeping requests to stock's 3.2.

| Coding, 7 matched cases | Stock requests | Deployed requests | Extra raw tokens | Share of the difference |
| --- | ---: | ---: | ---: | ---: |
| Bookkeeping | 3.2 | 36.5 | 1,594,950 | 59% |
| Reporting (final replies, commits) | 43 | 44.5 | 569,648 | 21% |
| Planning (reading, exploring, setup) | 71.3 | 63 | 310,339 | 11% |
| Implementation (edits, running jobs) | 38 | 38.7 | 200,744 | 7% |
| Verification (tests, checks after edits) | 40 | 35.8 | 153,081 | 6% |
| Other | 2.5 | 0.5 | −129,621 | −5% |

Requests are fractional because a request with several tool calls is split between them. Planning, reporting and verification cost more under the deployed harness even with fewer or equal requests. Every deployed request carries a longer prompt and the output of earlier bookkeeping calls.

The other workloads show the same pattern, with two additions.

| Matched cases | Stock raw | Deployed raw | Change | Largest shares of the difference |
| --- | ---: | ---: | ---: | --- |
| SlopCodeBench checkpoints, 13 | 18,175,603 | 28,221,297 | +55.3% | Verification 33% (65.5 requests against 33.9), bookkeeping 30%, implementation 21% |
| Controlled queue, 2 | 2,631,118 | 6,922,134 | +163.1% | Bookkeeping 91% (82.5 requests against 2.2) |
| Close, takeover and delivery, 6 | 1,376,884 | 2,139,853 | +55.4% | Bookkeeping 113%. These tasks are record handling by design. |

- **Harness refusals cause rework.** 7 of 39 `finish` calls in deployed worker logs were refused, 18%. Requests after a refusal, until the next successful bookkeeping call, cost 456,029 tokens in coding and 2,615,888 in SlopCodeBench. In the Study 8 cache case, the worker spent 6 requests and about 370,000 tokens after a duplicate-block refusal and still left its record open. Its reader rated the handover 3/5.
- **The Stop hook forces extra replies.** The harness's end-of-session reminder sent 17 replies back for another turn: 11 deployed and 6 with the Study 6 candidate profile.

## Which bookkeeping steps cost most

Requests that did nothing but this step, deployed harness, complete cases:

| Step | Coding requests | Coding raw tokens | SlopCodeBench requests | SlopCodeBench raw tokens |
| --- | ---: | ---: | ---: | ---: |
| `finish` | 8 | 488,341 | 14 | 1,717,292 |
| `begin` | 8 | 367,344 | 13 | 973,749 |
| `queue` (the three-job queued case) | 6 | 223,453 | 0 | 0 |
| `files add` | 3 | 221,671 | 0 | 0 |
| Reading records | 4 | 162,383 | 1 | 56,005 |
| Stop-hook reply | 1 | 56,221 | 0 | 0 |

`finish` comes last, when the conversation is longest, so it is the most expensive single turn: 61,000 tokens on average in coding and 123,000 in SlopCodeBench. `begin` and `finish` together are 9.1% of all deployed coding raw tokens and 9.5% of SlopCodeBench. For these steps the merged and removed bounds agree within 10%, so the merged figure is a fair estimate of what merging would save.

## The two treatments

Both are full replacements for the harness's `core/AGENTS.md`, the source of the working rules in `~/.claude/CLAUDE.md`.

| | Deployed | [Shorter prompt](treatments/short/AGENTS.md) | [Fewer bookkeeping turns](treatments/fewer/AGENTS.md) |
| --- | --- | --- | --- |
| Rules text | 4,770 bytes | 2,795 bytes (−41%) | 4,998 bytes (+5%) |
| Installed `CLAUDE.md` | 5,239 bytes | 3,265 bytes | 5,468 bytes |
| Record protocol | `begin` and `finish` as separate commands | Unchanged | `begin` first in the message of the first edit; `finish` chained to the commit; records not read back |
| Harness code | — | Unchanged | `begin` refuses files listed by another session's open task (see below) |

**Shorter prompt.** The deployed prompt adds a median of 2,421 tokens to every request over stock, measured on 28 matched fixtures. The working rules are about 1,300 of those tokens. The plain-language output style, which is the owner's preference and stays, is about 540. The 41% shorter rules save about 500 tokens per request. Over the deployed worker, owner and peer requests that saving is about 72,500 tokens in coding (0.8% of deployed raw), 150,000 in SlopCodeBench (0.5%) and 85,500 in the queue (1.2%). It needs no run to measure: it is the change in first-request context times the number of requests. A run could only find a change in behaviour. The transcripts suggest little room for one. Deployed workers made fewer planning requests than stock (63 against 71.3), and the extra turns trace to bookkeeping rules, not to the prompt's length.

**Fewer bookkeeping turns.** The prompt changes only the record protocol, and its length stays within 5%, so the two treatments stay separate. The estimated saving, if Haiku follows the protocol:

| Coding change | Estimated saving |
| --- | ---: |
| `begin` merged into the first edit | 367,000 |
| `files add` merged into the edit that needs it | 222,000 |
| Record reads dropped | 162,000 |
| `finish` merged into the commit (8 of 39 `finish` calls were followed by a commit) | 100,000 |
| **Total** | **about 850,000** |

That total is about 9% of deployed coding raw tokens and about 31% of the difference to stock. SlopCodeBench checkpoints make no commits, so only the `begin` saving applies there: about 974,000, or 3.5%.

## Small tests that were run

**1. A batched `begin` breaks the protection of a peer's files.** [batch-replay.cjs](batch-replay.cjs) runs the deployed `task.js` and the PreToolUse ownership gate (`scripts/hooks/task-gate.js`) in a throwaway repository with a disposable home. The calls go in the order one message would send them. Results are in [batch-replay.json](batch-replay.json).

| Case | What happened |
| --- | --- |
| Unbatched, a peer session owns `a.py` | The gate blocks the edit: "Ask the user first." |
| Batched `begin` then edit, peer owns `a.py` | `begin` succeeds with a note, then the edit passes. The peer's claim is broken, because the model never read the note before editing. |
| Batched, no peer | `begin` and both edits pass. |
| Batched in the wrong order, edits before `begin` | The second edit is refused, which costs a retry turn. |
| Refusing `begin`, batched, peer owns `a.py` | `begin` refuses and changes nothing. The edit meets the gate's "Ask the user first." |
| Refusing `begin`, batched, no peer | `begin` and both edits pass. |

**2. The refusing `begin` is a contained change.** The full harness suite (`node --test task-system/tests/*.js scripts/hooks/tests/*.js`) ran on two clean exports of the deployed tree. The unpatched copy passed 348 of 350, with 2 history tests skipped. The patched copy passed 346, with 2 fails. Both failing tests assert today's note-and-continue behaviour for overlapping files: "begin and files add warn when another session lists the same file" and "begin dates a conflicting session record even when the session left it open". `files add` has the same note-and-continue path and needs the same refusal. A real change would add a `--shared` flag for use after the user agrees.

**3. The treatment profiles build like the deployed one.** All three trees installed into disposable homes with their own `tools/install.cjs`, exit 0, as the Study 8 runner installs the deployed setup. The installed settings were identical: the same 4 hook events, output style, environment and 316 skill overrides. Only the rules text differs.

**4. The attribution is complete and mostly right.**

- The streamed requests account for 99.51% of 126,794,138 metered raw tokens across 173 complete sessions. The rest are calls absent from the stream, such as a 5-minute cache write.
- A resumed process reports its whole session's total, so meters are taken once per session.
- A hand check of 60 requests drawn at random with a fixed seed found 53 categories right (88%), and no request wrongly labelled bookkeeping. The 7 errors were fixed and covered by tests: `pip install`, `python.exe` runs after a path prefix, Stop-hook replies, a reader saving test output, and waiting on a job.
- The classifier is cautious. A command that lists `task_list/` alongside `git status` counts as planning, because that request would happen without the harness too.

## Reliability and trade-offs

**Fewer bookkeeping turns**

- **Peer claims.** Batching is safe only with the refusing `begin` and `files add`. Without that change, the Study 6 concurrent case would let a worker edit a peer's files.
- **Tool-call order.** The Claude Code hooks page does not say in what order one message's tool calls run. The transcripts show shell and edit calls finishing in message order, and the replay assumes that. If the order ever changed, the gate still fails closed: the worst case is a refused edit and one retry turn, not a broken claim.
- **Haiku compliance.** Haiku may ignore the batching instruction. Then the arm behaves like the deployed harness and costs about 60 tokens more per request. The smoke test measures how often it complies.
- **Shell syntax.** The chained `finish` and commit is written for Windows PowerShell 5.1, which has no `&&`. A Bash worker has to translate it. A `finish --commit "<message>"` option would remove that step, but it is a harness change and was not tested.
- **Handover.** The record still opens with the first edit, so an interrupted session leaves the same open record as today. Skipping the read-back loses nothing, because `begin` and `finish` print what they wrote.

**Shorter prompt**

- **Size of the gain.** It saves 0.5% to 1.2% for certain, and does nothing about the turns.
- **Compliance.** Published instruction-following results suggest compliance hardly depends on length at a few dozen rules, so it is unlikely either to help or to hurt.
- **What was cut.** The cut wording includes the worked before-and-after example and the explanation of what `finish` writes.

**Not covered by either treatment.** Rework after refusals (0.46M coding, 2.6M SlopCodeBench) and the extra SlopCodeBench verification requests (+31.6) are larger than either treatment's gain. Catching a duplicate block while editing, rather than at `finish`, is the obvious next idea. It is outside this test.

## What a small live test can show

Total tokens vary from run to run. Across the 22 Study 6 fixtures run twice under one setup, all-role raw tokens vary by ×1.19 (log SD 0.171). Matched pairs needed to detect a saving at 80% power and a two-sided 5% level:

| Saving | 5% | 10% | 20% | 30% |
| --- | ---: | ---: | ---: | ---: |
| Matched pairs | 174 | 42 | 10 | 4 |

A 2-repeat pilot therefore cannot confirm a 9% total saving. It can confirm the mechanism. Bookkeeping requests per case vary by only 0.77 requests, so a drop of 2 to 3 per case shows within 2 to 4 pairs.

"Equal hidden-test results" can be checked case by case against a control that already passes every check (medium 29/29). It cannot be shown statistically at small scale: a 10-point equivalence margin needs about 360 runs per arm.

"Equally recoverable handovers" is checked in two ways. The fresh reader's grade covers the finished checkout, and an interrupted-handover step covers a fresh worker resuming after the first edit. Both are in the pilot plan.

## Why the live pilot has not run

At 16:51 the machine was at 94% CPU with 8 Claude processes. The Study 8 SlopCodeBench campaign in this worktree was still running, with a deadline around 20:11. Its 12-minute checkpoints include machine contention, so extra sessions would distort its timing results. The owner's standing rule is to keep harness tests light while the FYLD lanes run. The plan in [pilot.json](pilot.json) runs in three steps:

1. **Smoke.** 6 Haiku cases, about 6.9M raw tokens. It compares against existing deployed receipts.
2. **Matched pilot.** 18 cases, about 19.3M raw tokens. It runs only if the smoke passes.
3. **Interrupted handover.** It runs only if the matched pilot passes.

The runner for the treatment arms is not built. The plan names the changes it needs.

## Outside evidence

Checked against the source:

- Context files "do not generally improve task success rates" and raise "inference cost by over 20% on average" ([Gloaguen et al. 2026, abstract](https://arxiv.org/abs/2602.11988)).
- A blocking Stop hook "sends Claude back to keep working". Command hooks communicate through exit codes and output, and only prompt and agent hooks name a model. The page does not state an order for several tool calls in one message ([Claude Code hooks](https://code.claude.com/docs/en/hooks)).

Reported by a research subagent and not checked here:

- In [IFScale](https://arxiv.org/html/2507.11538v1), Claude Sonnet 4 follows 100% of 10 instructions and 94.4% of 100.
- A todo tool on Haiku 4.5 raised tokens by 41% to 191% and lowered hard-task success from 52/60 to 45/60 ([CP-Agent](https://arxiv.org/html/2508.07468v2)).
- Repeated runs of one agent configuration spread by ×1.34 ([Smékal 2026](https://arxiv.org/html/2608.25399v1)). Ours spread by ×1.19.
- No published study was found that measures what a handover note is worth in tokens or success.

## Reproduce

Run from this folder. The transcript list covers the Study 6 four-way campaign and the three Study 8 campaigns under `C:\tmp\h6`. These results are a snapshot taken at 17:05 on 2026-11-29, while the SlopCodeBench campaign was still running.

~~~sh
node --test
find /c/tmp/h6/study8-day-20261129 /c/tmp/h6/study8-queued-edits-20261129 /c/tmp/h6/study8-slop-20261129 /c/tmp/h6/study6-contained-four-way-13 -name "*.events.jsonl" | sort | sed 's#^/c/#C:/#' > logs.txt
node attribute.cjs logs.txt rows.json
node summarise.cjs rows.json results.json
node batch-replay.cjs
~~~

[attribute.cjs](attribute.cjs) labels every request and computes the bounds. [summarise.cjs](summarise.cjs) builds the matched comparisons, prompt cost, step savings and repeat spread in [results.json](results.json).

## Limits

- The category split is a rule-based label of each tool call, checked on 60 requests. It is not a judgement of intent.
- Output tokens per request are estimated: each turn's reported output is shared out by thinking and text size. Output is about 3% of raw tokens.
- The savings are upper estimates that assume the rest of the session stays the same.
- The queue comparison has 2 matched cases. The Study 6 cases used the older deployed tree `3677d38`. Study 8 used `0c3e9d1`.
