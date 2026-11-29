# Would a leaner routine-coding startup save tokens?

Short answer: yes, but the saving is small next to the gap with stock.

The lean profile used here keeps every rule and hook. It shortens the instructions and denies nine built-in tools that no Study 8 role ever called. In six matched Haiku cases it worked: every case passed all 29 hidden checks, wrote its task record and handed over as well as deployed. Its first request was 5,580 tokens (22.8%) smaller. Worker tokens per request fell 10.6%. Worker tokens per job fell 4.5%, which is within the run-to-run noise of three cases.

Projected onto Study 8's SlopCodeBench checkpoints, the same profile saves about 6% of deployed's tokens and closes about 17% of its gap with stock. The rest of the gap comes from deployed making more requests than stock: record commands, more test cycles and refactors forced by the duplicate-block check. A shorter startup cannot remove those. The tool part of the saving would cut stock's cost just as much.

Terms:

- **Startup prefix**: the system prompt, tool definitions and first user message. Claude Code resends all of it with every request, almost always as cache reads.
- **Record request**: a model response whose only action was a `task.js begin`, `finish` or `files` command.
- **Raw tokens**: uncached input plus cache writes plus cache reads plus output.
- **Matched checkpoint**: a SlopCodeBench checkpoint that stock, deployed and Superpowers all finished with complete meters.
- **Lean profile**: deployed with [lean-CLAUDE.md](lean-CLAUDE.md) and nine unused built-in tools denied. It keeps the plain-language output style.

## Where the gap comes from

Study 8's campaign was still running. At 17:39 UTC on 29 November it had 16 matched checkpoints (Haiku 5.5, high effort, Claude Code 2.1.332). The earlier eight-checkpoint figures (+64%, 226k before the first edit) came from a smaller sample of the same campaign.

| 16 matched checkpoints | Stock | Deployed | Superpowers |
| --- | ---: | ---: | ---: |
| Raw tokens | 21,609,208 | 33,324,169 | 24,389,636 |
| Model requests | 251 | 359 | 277 |
| Median first request, all input | 23,935 | 26,353 | 26,126 |
| Median input tokens before the first edit | 140,400 | 274,005 | 140,182 |
| Median requests before the first edit | 4 | 6 | 3.5 |
| Record requests | 0 | 32 | 0 |

Deployed used 11,714,961 more raw tokens than stock (+54%). Its startup prefix is only 2,418 tokens larger. Carried over 359 requests, that is 0.87M tokens, 7% of the gap.

Study 8's [token report](../study-008/TOKENS.md) compared requests position by position on its first 11 matched checkpoints. On positions both setups reached, deployed read 564,204 fewer cached tokens than stock. The whole difference sits in deployed's extra requests: 108 more than stock on these 16 checkpoints. Each extra request re-reads the conversation so far, which is why cache reads made up 98% of the gap in that report.

Before the first edit, deployed spent two more requests than stock. In 14 of 16 checkpoints one of them was `task.js begin`. Others read `task_list/README.md` or an earlier record, or checked that `task.js` exists. Both setups spent similar thinking on planning. The larger prefix explains about 15k of the 134k pre-edit difference.

Across whole jobs on the report's 11 checkpoints, deployed made 22 test edits and 36 test runs against stock's 6 and 10. On the 16 checkpoints here it also made 32 record requests. Removing the record requests alone would save an estimated 3.1M to 6.7M tokens (9% to 20% of deployed's total). The low estimate assumes each record call added only its visible command and output to later requests. The high estimate also counts any thinking in that response. Official correctness on Study 8's first 10 graded checkpoints was nearly level: deployed passed 379 of 449 collected checks, stock 376 and Superpowers 384.

## What each startup part costs

`profile.cjs` built each profile the way Study 8 builds it. It captured each first request at a local endpoint that rejected it, so no model was called. A repeat of the deployed profile differed by 28 bytes. Bytes convert to tokens at 3.09 bytes per token, from the deployed-minus-stock difference that both sources measure: 7,467 bytes and 2,418 tokens. The live cases show this conversion understates the tool saving by about 10%.

| Profile | First-request bytes | Tokens saved per request vs deployed | Projected saving on the 16 checkpoints | Share of deployed's tokens |
| --- | ---: | ---: | ---: | ---: |
| Deployed | 66,733 | 0 | 0 | 0 |
| Lean instructions | 64,021 | 878 | 0.32M | 0.9% |
| Lean instructions, no output style | 61,756 | 1,611 | 0.58M | 1.7% |
| Documented switches: `disableWorkflows`, `CLAUDE_CODE_DISABLE_CRON=1` | 60,414 | 2,046 | 0.73M | 2.2% |
| Deny 9 unused built-in tools | 53,876 | 4,163 | 1.49M | 4.5% |
| Lean profile (live arm), measured live | — | 5,580 | 2.00M | 6.0% |
| Deny 9 unused tools and Agent | 47,026 | 6,380 | 2.29M | 6.9% |
| Lean instructions, no style, 9 tools denied | 48,845 | 5,791 | 2.08M | 6.2% |
| Stock | 59,266 | 2,418 | 0.87M | 2.6% |
| Stock with the 9 tools denied | 46,391 | 6,586 | 2.36M | 7.1% |

The projection assumes the same 359 requests. It holds only if the change leaves behavior alone.

The nine unused tools are Workflow, ScheduleWakeup, ReportFindings, CronCreate, CronDelete, CronList, EnterWorktree, ExitWorktree and NotebookEdit. Across about 1,500 tool calls by every role in Study 8 and Study 7, nobody called them. Workers used PowerShell, Edit, Write, Read, Grep, Glob, Skill (9 calls) and TaskStop (1 call). Workflow alone is 5,716 bytes, ScheduleWakeup 4,663 and ReportFindings 2,422. A bare tool name in `permissions.deny` removes the tool from the request, as Claude Code's docs say. The documented switches remove Workflow and the Cron tools only.

The skill listing is already small. The harness hides 316 skills with `skillOverrides: user-invocable-only`, and Claude Code caps the listing at 1% of the context window. `/context` counts 2.0k tokens of skills for deployed against 2.2k for stock. Study 7 made that change. It cut the first request by 35.8% and whole coding jobs by 15.1%, and all four fixes still passed.

## Live matched cases

`live.cjs` ran three deployed and three lean cases on the medium fixture: implementing an asynchronous single-flight cache, checked by 29 hidden checks. Each case got a fresh stock reader. It used Study 8's frozen runner, model, limits, grader and reader prompt, one case at a time, and alternated which arm went first.

| Medium fixture, 3 cases per arm | Deployed | Lean |
| --- | ---: | ---: |
| Hidden checks passed | 29/29, 29/29, 29/29 | 29/29, 29/29, 29/29 |
| First request, input tokens | 24,454 to 24,465 | 18,876 to 18,879 |
| Worker requests | 24, 18, 17 (59) | 23, 23, 17 (63) |
| Worker raw tokens | 2,666,101 | 2,545,274 (−4.5%) |
| Worker raw tokens per request | 45,188 | 40,401 (−10.6%) |
| Reader raw tokens | 364,263 | 411,073 |
| All roles, raw tokens | 3,030,364 | 2,956,347 (−2.4%) |
| Finished task record | 3/3 (one case wrote two) | 3/3 |
| Record requests | 2, 2, 2 | 2, 1, 2 |
| Closing Changed / Checked / Left over / Record | 2/3 | 3/3 |
| Reader named the source, the test and its command | 3/3 | 3/3 |
| Reader clarity / 5 | 3, 3, 3 | 4, 3, 3 |
| Startup passed Study 8's check | 3/3 | 3/3 |

The first-request saving repeated to within 6 tokens. Per request, the lean worker carried 4.8k fewer tokens on average, most of the 5.6k prefix difference. Its total saving was smaller because it made 4 more requests. Request counts ranged from 17 to 24 within each arm. Three cases per arm cannot show whether that difference is real. Detecting a 5% change in total tokens would take hundreds of cases per arm. The fixed prefix and tokens per request are the measures that show the effect.

The original reader grade failed every case on both arms. Each reader ran the public test and then printed its exit code, which the frozen exact-command check does not accept. Study 8 reports the same false negative. Two lean closing messages used headed sections instead of four single lines. They still gave all four parts, and the check above counts them.

## Trade-offs

- **Features.** Denying the nine tools removes `/loop`, session cron reminders, workflows and ultracode, host-requested code-review findings, notebook editing and worktree switching. Denying Agent also removes subagents, and terminal `/code-review` runs as a subagent. These denials suit a routine-coding or benchmark profile, applied with `--settings <file>`, a project `.claude/settings.json` or a separate `CLAUDE_CONFIG_DIR`. Applied globally, they would break the owner's interactive sessions. Settings lists merge, so a project file cannot lift a deny set in user settings.
- **Fragility.** A deny list matches tool names. If Claude Code renames a tool, the deny stops working and nothing reports it. Task has already become Agent. The documented switches survive renames but cover only about half the saving. A startup check that the expected tools are absent would catch a rename.
- **Caching.** A different tool set gives a different prefix, so a lean session's first request cannot reuse a full-tool session's cache. Every Study 8 worker, in all three setups, read the same 15.2k cached tokens on its first request. Raw tokens do not change, because a cache write counts the same as a read. Dollars rise by one cache write per session when no other lean session ran within the cache lifetime.
- **Instructions.** Moving the queue, takeover and several-record rules out of CLAUDE.md saves 0.9k tokens per request. Queue sessions would then depend on loading the `experiment-queue` skill or running `task.js --help`. Vercel found that agents skipped an available skill in 56% of cases unless an instruction told them to use it. The saving is small, and the risk lands on the queue workflows the harness exists for. The live cases tested routine coding only.
- **Output style.** Dropping it saves 0.7k tokens per request. It carries the banned-phrase list behind the prose measures, so dropping it needs its own prose comparison.
- **Session length.** The saving is fixed per request, so its share shrinks as the conversation grows. The live prefix saving is 12% of a medium-fixture request (mean 45k), 6% of a SlopCodeBench request (mean 90k) and about 1.4% of a long FYLD lane step (median about 405k).
- **Model.** The token counts carry over to Opus 5.5, because the prefix text is the same. Behavior effects measured on Haiku may not carry over.

## Larger levers, not tested here

Records, tests and gate refusals drive the request gap, so they are the next experiments. Each one trades tokens against something the harness is for.

1. **Record bookkeeping in hooks.** Two record requests per job cost 9% to 20% of deployed's tokens. A hook runs outside the model loop and costs no request. For example, a hook could open the record on the second code-file write instead of refusing the write, and close it from the four closing lines. This needs a handover test with the fresh reader, because the model currently writes the record's goal and plan.
2. **The duplicate-block check on test code.** `finish` refuses a new block of 6 or more repeated lines, and it counts test files. In 18 deployed worker transcripts from Study 8 and this folder, 5 `finish` calls were refused, all for duplicate blocks. The 22 requests from those refusals to the end of each job carried 1.55M of 33.2M input tokens (4.7%). In the first live deployed case, a refused `finish` led to 9 requests that refactored a regression test into a helper module. On the way, the new helper hit the record gate, which cost a `files add` and a second write. Repeated setup lines are common in tests, so exempting test files is worth testing against the maintenance measures.
3. **Record text.** The first live reader rated the handover 3/5. It called the record's checks section "machine-generated noise, such as token pricing and prose patterns" that "buries the few facts a colleague needs". `finish` writes that text, and the worker reads it back as a tool result. A shorter `finish` output could help handover and tokens together.
4. **Test volume.** Deployed's rule "plus one test for any branch, loop or parser" brings 3.6 times stock's test edits and runs. Its official score was within 3 of 449 checks of stock's. Chen et al. (arXiv 2602.07900) found that discouraging agent-written tests cut API calls by 25–35% with no significant change in resolution. Study 8's mutation replay found value in the tests: the queued stock and deployed suites each caught 13 of 13 established faults. A test-volume change should be scored on hidden checks and on fault detection.

## Sources

Local: Study 8 receipts in `C:\tmp\h6\study8-slop-20261129` and [TOKENS.md](../study-008/TOKENS.md); this folder's live receipts in `C:\tmp\h6\lean-startup-runs`; Study 7 [profile results](../study-007/results/profiles.json) and [coding result](../study-007/README.md); [Study 6 preference review](../../docs/study-6-preference-review.md); [queue audit](../../docs/queue-audit-validation.md).

Web: [Claude Code prompt caching](https://code.claude.com/docs/en/prompt-caching) (request layout, bare-name deny, cache invalidation); [skills](https://code.claude.com/docs/en/skills) and [env vars](https://code.claude.com/docs/en/env-vars) (1% listing budget); [workflows](https://code.claude.com/docs/en/workflows) and [scheduled tasks](https://code.claude.com/docs/en/scheduled-tasks) (feature switches); [settings](https://code.claude.com/docs/en/settings) (precedence and list merging); Gloaguen et al., [Evaluating AGENTS.md](https://arxiv.org/html/2602.11988) (context files add 2.5 to 3.9 steps and about 20% cost, with no significant success change); Chen et al., [arXiv 2602.07900](https://arxiv.org/html/2602.07900v2) (test volume and resolution); [Vercel agent evals](https://vercel.com/blog/agents-md-outperforms-skills-in-our-agent-evals) (skills skipped without an instruction).
