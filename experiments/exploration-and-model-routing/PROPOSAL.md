# Proposal: an exploration setting and multi-model helpers for the task harness

29 November 2026. Status: proposal only. No harness code has changed.

## Summary

This proposes two optional features for the queue (the ordered list of experiments a session works through with `task.js queue`).

1. **Exploration setting.** A level from 0 to 3 that the owner sets per queue. At 0 the session runs the queue and interprets results, as it does today. At higher levels it may propose new ideas, then run small capped tests of them (probes), then search the web for new directions. A token budget bounds each level.
2. **Model routing.** A queue item can name one model, or several models and a pattern. Two patterns are proposed: `compare` (each model writes its own report, then one merge) and `review` (each model scores and criticises a document, then a tally).

Both are off by default. An item with no new fields, in a queue at level 0, must produce the same files and the same prompt text as today. A test checks this byte for byte.

Both features reuse what the queue already has: proposed items, `waits_on` dependencies, helpers (subagents that each take one item from a brief) and the results file. Neither needs a new scheduler.

Decisions needed from the owner are listed under "Open questions".

## What the harness has today

Facts from a read of `harness/` on 29 November 2026.

- A queue item is `task_list/queue/<id>.md` with frontmatter `id, title, status, rank, waits_on, adopt_if, proposed_by`. There is no model field (`queue.js:199-202`).
- `waits_on` already accepts `id:result`, so one item can wait for another item's result.
- A session can add an item as `--proposed`. The proposer cannot accept its own proposal (`queue.js:244`). The skill tells a research session to propose and not run (`SKILL.md:66`).
- A helper is a subagent given `task.js next <id> --brief`. The core code never starts a model. It prints the brief and the session uses its own agent tool.
- Two tools already start other command-line assistants: `tools/live-probe.cjs` (`claude -p` or `codex exec`) and `scripts/orchestrate-codex-worker.sh`.
- Token counts come from Claude transcripts only (`usage.js`). Codex tokens are never read (`usage.js:9`). `finish` does not save which models ran.
- Nothing in the skill or the queue code covers web research, new ideas or budgets.
- Limits that shape the build: `task.js` is 942 lines and may not grow. `queue.js` is 729 lines, 71 under the 800-line limit. The flag list in `lean.js:35-37` is fixed and refuses unknown flags.
- About 300 tests in 40 files. `test_shared_queue_session.js` covers a parent and helpers under one session ID.

## What the research says

Full source list at the end. Where evidence conflicts, this says so.

**Mixing models helps less than expected.** Mixture-of-Agents (several models draft, one aggregates) scored 65.1% against 57.5% for one model on AlpacaEval 2.0 [1]. A later paper found one strong model sampled several times beat the mixed version by 6.6%, because weaker models lower the average draft [2]. These conflict. The safe reading: mix models of similar quality, and allow the same model to be sampled more than once.

**Debate does not pay for its tokens.** At equal token budget, taking several independent answers beat multi-round debate on all but one dataset, and gains flattened after round one [4][5]. So: independent drafts, one merge, no rounds.

**Review panels: two or three reviewers from different vendors.** A panel of three small models agreed with humans better than one large model, at 7 to 8 times lower cost [9]. Nine judges from 7 vendors behaved like about 2 independent votes [10]. Models favour their own text [7]. On paper review, an AI reviewer matched human-to-human agreement (0.42 against 0.41) when it scored 7 fixed dimensions [13]. On judging research ideas, models were near chance [15]. So scores need a fixed rubric, and criticism is worth more than the number.

**Orchestration costs tokens and fails in known ways.** Anthropic reports multi-agent research uses about 15 times the tokens of chat, against 4 times for a single agent [17]. Its fix for overhead: workers write to files and pass back a short reference. A study of 1,600 multi-agent traces put 44% of failures on system design and 32% on agents misunderstanding each other; adding one verification step gave +15.6% [20].

**Automated research produces few distinct ideas and unreliable reports.** Of 4,000 model-generated ideas about 200 were unique [15]. Ideas rated well on paper lost more score than human ideas once experts built them [40]. The AI Scientist invented a results table and edited its own time limit [14]; 42% of its experiments failed on coding errors [38]. Systems that work (AlphaEvolve) depend on a result a program can check [41]. I found no direct trial of exploration budgets or of writing the pass line before the run. Those two rules below are inferred from these failures.

**Web pages are an attack route.** An agent that holds private data, reads untrusted pages and can send data out is exposed to instructions hidden in those pages [46]. Anthropic measured 1.4 to 2.4% attack success with its safeguards on [47].

## Feature 1: exploration setting

One command sets the level for the queue: `task.js queue explore <0-3> [--budget <tokens>]`. The level is stored on the board and shown in `queue status` and `SESSION.md`.

| Level | The session may | Extra tokens allowed |
| --- | --- | --- |
| 0 (default) | Run the queue and interpret results. Today's behaviour. | 0 |
| 1 propose | Add up to 3 proposed items per finished item. The owner accepts or rejects. | Proposal text only |
| 2 probe | Also run probes without waiting for the owner, inside the budget. | Owner's budget; suggested 10% of queue tokens |
| 3 open | Also do web research for new directions when no item is ready. | Owner's budget; suggested 25% |

A **probe** is a queue item marked `kind: probe`. `queue add --probe` refuses it unless it carries all of these:

- **Trigger:** the result or the fetched page that prompted the idea. This is the defence against generic ideas.
- **What is new:** one line. The command refuses a title that repeats an item in the queue, the results file or the queue archive.
- **Metric and pass line,** written before the run. Example: "triangulate in stream on 20 frames; pass if at least 3 times faster than COLMAP with reprojection error under 1.5 px".
- **Token cap** for this probe.

Rules for probes:

- A probe can record `measured`, `failed` or `inconclusive`. It cannot record `adopted`. A probe that passes becomes a proposed full item for the owner.
- When the exploration budget is spent, `add --probe` refuses. This is how the session stops; the existing stop check needs no change.
- Web reading runs in a helper with read-only tools. It writes notes to a file and returns the path and at most 10 lines. Text from a page is data and is never followed as an instruction.
- The exploration instructions live in a separate file in the `experiment-queue` skill. A session reads it only when the level is above 0, so level 0 loads no new text.

## Feature 2: model routing

**Single model.** `queue add ... --model <alias>` writes `model: <alias>` to the item. The brief gains one line naming the model. For a Claude model the session passes it to its own agent tool. This needs no new process code.

**Aliases.** A small file on the board maps a short name to a command-line assistant and a model ID, for example `haiku`, `opus`, `gpt`. The owner writes it. An unknown alias is refused.

**Other vendors.** A new adapter module builds the command for the vendor and runs it without a prompt for input:

- Codex: `codex exec --json -m <model> -s read-only -o <file>` [29][30].
- Claude: `claude -p --bare --model <model> --output-format json` [28][32]. `--bare` matters: without it the worker loads this project's hooks and instructions.
- Gemini: `gemini -p --output-format json` [34]. Optional, not in the first build.

These workers are read-only and never touch the board. The helper that owns the item records the result. That keeps session ownership, claims and hooks as they are.

**Patterns.** `queue add "survey X" --models gpt,opus --pattern compare` expands at add time into ordinary items:

```
survey.gpt      model: gpt     writes results/survey.gpt.md
survey.opus     model: opus    writes results/survey.opus.md
survey.merge    waits_on: survey.gpt:result, survey.opus:result
```

- `compare`: the merge item gets the drafts as "Draft A" and "Draft B", without model names. It merges; it does not pick a winner [1]. It lists claims that only one draft makes. The name mapping is saved in the result row.
- `review`: each reviewer returns JSON under a fixed schema: a 1 to 10 score on each rubric dimension, up to 5 criticisms with the passage each refers to, and a confidence. The tally item is code, not a model. It prints the scores, the mean, the spread and any dimension where reviewers differ by 3 or more. A model-written synthesis of the criticisms is an optional last item.
- The same alias may appear twice (`--models opus,opus`) to sample one model twice [2].
- If one child fails it gets one retry. The merge then runs with what exists and names the missing model, as long as two outputs remain.

**Sending data out.** An item routed to a second vendor must list the files it sends. Without that list the add is refused.

## Token efficiency

The owner counts raw tokens, so prompt caching does not lower the count. Sending less does.

1. Level 0 and items with no model field add 0 bytes to any prompt.
2. One model is the default. Several models is a per-item choice.
3. Workers write full output to a file. They return a path and a short summary bound by a schema (`--json-schema` on Claude, `--output-schema` on Codex) [28][29].
4. Only the merge item reads the drafts. The lead session reads the merge.
5. One merge round. No debate.
6. The review tally runs in code and costs 0 tokens.
7. Draft and review workers run bare, without the harness instructions.
8. At most 3 reviewers [9][10].
9. Tokens per model are saved in each result row, from Claude's `modelUsage` and Codex's `turn.completed.usage` [29][33].

Expected cost of `compare` with two models: two single runs plus one merge that reads two reports. The target is at most 2.6 times a single run, to be measured in trial T2. I have not measured it.

## Protecting existing behaviour

- New code goes in new modules (routing, adapter, tally, exploration). `task.js` gets no lines. `queue.js` gets only the calls into them.
- The flag list in `lean.js` gains the new flags and nothing else changes there.
- Item files without the new fields parse and print as before.
- No hook changes. Second-vendor workers do not write to the board, so the task gate and ownership rules see only the helper.
- The Codex side needs the same skill text; `tools/render.cjs` already generates both.
- The README says settings set `CLAUDE_CODE_SUBAGENT_MODEL=sonnet`, but the current installer does not. Fix that line when routing lands, since routing makes the helper model explicit.

## Tests

**Unit tests** (no model calls, `node --test`, one file per new module):

1. An item added with no new flags gives a byte-identical item file and brief to a stored copy from today.
2. `--models a,b --pattern compare` creates three items with the right `waits_on`. The merge item is blocked until both results exist.
3. Unknown alias and unknown pattern are refused.
4. The adapter builds the expected arguments per vendor without launching. It parses stored Codex and Claude output into token counts.
5. One failed child: one retry, then the merge runs and names the missing model. Two failed children of two: the merge stays blocked.
6. The tally turns stored review JSON into the table, mean, spread and disagreement flag. Malformed JSON is refused.
7. The merge brief contains "Draft A" and no model name.
8. A second-vendor item with no file list is refused.
9. Level 0 refuses `add --probe`. Level 2 refuses a probe with no metric, no pass line or no cap, a probe that repeats an archived title, and a probe after the budget is spent. A probe cannot record `adopted`.
10. The level appears in `queue status` and `SESSION.md`.
11. The full existing suite passes with the same counts as before.

**Live trials** (Haiku, raw tokens, each needs the owner's go because the machine is shared):

| Trial | Setup | Passes when |
| --- | --- | --- |
| T1 no regression | `tools/smoke-harness-profiles.cjs` on the deployed and the updated harness, 3 runs each, no new fields | Both pass. Hook text size (`contextChars`) is identical. |
| T2 compare | A research question with a 10-fact answer key. Single run, `haiku,haiku`, and Haiku plus one second-vendor model | Finishes unattended 3 of 3. Merged report covers at least as many facts as the best single. Tokens at most 2.6 times single. |
| T3 review | A short paper with 5 planted flaws, 1 reviewer against 3 | Panel finds more planted flaws than one reviewer. The same reviewer run twice differs by at most 1 point per dimension. |
| T4 exploration | A fixture task where a better method exists and can be found. Levels 0, 1 and 2 | Level 0: no proposals, tokens equal to today. Level 2: every probe has its pass line written before its run, rerunning a probe's command reproduces its number, exploration tokens stay under budget, and all normal items still finish. |

T4 also reports how many probes were distinct and how many beat the baseline. Those are results to read, not pass lines. The trials are not yet sized in tokens.

## Build order

1. `model:` field and brief line, Claude models only.
2. Adapter and Codex token parsing.
3. `compare` and `review` expansion, and the tally.
4. Exploration levels 0 and 1 (mostly skill text plus the proposal cap).
5. Probes (level 2).
6. Level 3, only after T4 shows level 2 holds its budget.

Each step ships with its unit tests and can stop there.

## Open questions

1. Second vendor through the Codex command line already installed (recommended: no new dependency, no API keys), or through an API layer such as LiteLLM?
2. Which files may be sent to a second vendor? I did not research the vendors' data-retention terms.
3. Default exploration budgets: are 10% and 25% right?
4. Is Gemini in scope?
5. Codex has no documented token cap flag. The proposal uses a wall-clock limit for those workers. Is that enough?

## Risks

| Risk | Guard |
| --- | --- |
| A fetched page carries hidden instructions | Read-only web helper, notes returned as data, no board or push rights |
| Private code reaches a second vendor | Explicit file list per item |
| A probe reports a number it did not measure | Pass line before the run, command saved, rerun before promotion |
| Ideas repeat | Duplicate check against queue, results and archive; a trigger is required |
| Token use grows unnoticed | Per-model tokens in every result row; budget refusal at add time |
| Model scores read as more exact than they are | Rubric, spread shown beside the mean, disagreement flagged |

## Sources

Read directly unless marked "abstract only".

1. Mixture-of-Agents Enhances LLM Capabilities, 2024. https://arxiv.org/abs/2406.04692
2. Rethinking Mixture-of-Agents, 2025 (abstract only). https://arxiv.org/abs/2502.00674
4. Reasoning in Token Economies, 2024. https://arxiv.org/html/2406.06461v3
5. Stop Overvaluing Multi-Agent Debate, 2025 (abstract only). https://arxiv.org/abs/2502.08788
7. LLM Evaluators Recognize and Favor Their Own Generations, 2024 (abstract only). https://arxiv.org/abs/2404.13076
9. Replacing Judges with Juries, 2024. https://arxiv.org/html/2404.18796v2
10. Nine Judges, Two Effective Votes, 2026 (abstract only). https://arxiv.org/abs/2605.29800
13. Stanford Agentic Reviewer, technical overview, 2025. https://paperreview.ai/tech-overview
14. The AI Scientist, 2024. https://arxiv.org/html/2408.06292v3
15. Can LLMs Generate Novel Research Ideas?, 2024. https://arxiv.org/html/2409.04109v1
17. How we built our multi-agent research system, Anthropic, 2025. https://www.anthropic.com/engineering/multi-agent-research-system
20. Why Do Multi-Agent LLM Systems Fail?, 2025. https://arxiv.org/html/2503.13657v3
28. Run Claude Code programmatically. https://code.claude.com/docs/en/headless
29. Codex non-interactive mode. https://learn.chatgpt.com/docs/non-interactive-mode
30. Codex command line options. https://learn.chatgpt.com/docs/cli/reference
32. Claude Code CLI reference. https://code.claude.com/docs/en/cli-reference
33. Agent SDK: track cost and usage. https://code.claude.com/docs/en/agent-sdk/cost-tracking
34. Gemini CLI headless reference. https://raw.githubusercontent.com/google-gemini/gemini-cli/main/docs/cli/headless.md
38. Evaluating Sakana's AI Scientist, 2025 (abstract only). https://arxiv.org/abs/2502.14297
40. The Ideation-Execution Gap, 2025 (abstract only). https://arxiv.org/abs/2506.20803
41. AlphaEvolve, Google DeepMind, 2025. https://deepmind.google/discover/blog/alphaevolve-a-gemini-powered-coding-agent-for-designing-advanced-algorithms/
46. The lethal trifecta, Simon Willison, 2025. https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/
47. Mitigating prompt injections in browser use, Anthropic, 2025. https://www.anthropic.com/research/prompt-injection-defenses

Source numbers follow the research notes, so some numbers are skipped.
