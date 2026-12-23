# Research prompts for the harness redesign

**For Claude or Codex sessions on this PC.** Each session studies one topic, then tests its best ideas on its own copy of the harness. Together they feed one plan for a smaller harness that keeps the task board and the queue.

## What the owner wants

- **Fix first:** reports and instructions full of jargon, functions nested too deeply, poor structure, code that is hard to maintain.
- **Keep:** the record of what was done, where and why. The queue, which works well for getting through a list.
- **Add:** a queue that changes its plan. A confusing result should lead to research or a new task before the queue moves on.
- **Add:** ready-made flows. For example: one planning task, three reviews by chosen models, one combined action list, then the actions.
- **Drop:** the bundled skills and agents, which are not used, and the `night-shift` skill with the old commands only it needs.

## How to run them

1. Paste a short prompt from [README.md](README.md) into a new session. It points the session here.
2. Run prompt 1 first. It gives the others a way to tell a real change from luck.
3. Prompts 2 to 7 can run at the same time. They take turns at model tests, because this PC allows four workers in all.
4. Run prompt 8 last, when the seven pages are in.

| # | Topic | Most tokens for tests |
|---|---|---:|
| 1 | Telling a real change from luck | 1 million |
| 2 | Plain language | 2 million |
| 3 | Code structure and upkeep | 8 million |
| 4 | Long work and handover | 8 million |
| 5 | Records a stranger can check | 3 million |
| 6 | A queue that changes its plan | 5 million |
| 7 | Ready-made flows | 5 million |
| 8 | One plan | none |
| | **Total** | **32 million** |

These limits are suggestions. They count raw tokens used by test workers, not by the research session itself.

## Opening block: applies to every prompt

```text
You are researching one topic for the redesign of my agent harness, and testing small ideas on a copy of it. The harness is a task board, a queue, command-line tools, hooks and instructions around Claude Code and Codex. It does not change the model.

Where things are:
- Work in C:/Users/james/Documents/TaskSystemAudabilityHarness/private/candidate-review. Read docs/harness-investigation/README.md and docs/harness-investigation/next-version/ first. Do not repeat what they already settle.
- Your copy of the harness is ready in private/lab-<number>-<topic>, on branch lab at commit 1c82b25. The README lists the name. Change only that copy. Never edit the live harness at C:/Users/james/Documents/TaskSystemAudabilityHarness/harness, and never change private/candidate-overnight.
- To run the copy's own tests: node tools/redesign/run-harness-tests.cjs private/lab-<number>-<topic>. It takes about a minute.
- For live runs, commit in your copy and pass that commit ID to the tools in tools/discern. They find it by themselves.
- Test on throwaway repositories, not on a real task board. The main queue is paused. Do not add to it or release it. Use one ordinary task record for this work.

Order of work:
1. Look up what is known. Open the sources, not just search results. For each key finding give the link, year, sample size, what was compared, the size of the effect, and whether it was peer reviewed. Look for studies that disagree. Say "no evidence found" where that is true. Never put my name, project, code or file paths in a web search.
2. Pick at most three ideas. For each, write before testing: the one thing you change, what should happen, how you will measure it, and the result that would make you drop it.
3. Test cheaply first. Start with a script and no model. Then use saved runs. Use live model runs only for what is left.
4. In a live test, compare the changed copy with the unchanged one on the same tasks, at the same time, in mixed order. Include a run with no harness where that makes sense. Repeat each at least three times. Show every result, not just the average.
5. Undo any change that misses its rule. Report misses as misses.

Limits: test workers are GPT-6 Luna or Claude Haiku 5.5 only, at most four at once on this PC, and none while less than 3.5 GB of memory is free. Work out the likely cost before each run, count tokens already used, and stop before the limit in the table. Install and merge nothing.

Taking turns: only one session runs model tests at a time. Create the folder private/model-turn with mkdir, without -p, before a live run. If that fails, another session has the turn: do work that needs no model, and try again later. Write your topic and start time in private/model-turn/who.txt. Remove the folder when your run ends, even if it failed. Never remove another session's turn. If one looks abandoned, say so in your page.

Write the result to the page named for your topic in docs/harness-investigation/redesign/README.md, in the layout given there. The page must make sense to someone who has read nothing else, because a later session will plan and change the harness from these pages alone. Use everyday words and short sentences. No invented labels.

Save and push:
- Put test scripts in tools/redesign/<number>-<topic>/. Put small result files that the page relies on in kept-data/redesign/<number>-<topic>/, with a line in kept-data/MANIFEST.md. Large logs stay in private/.
- For each change worth keeping, save it from your copy with git diff 1c82b25 as docs/harness-investigation/redesign/patches/<number>-<short-name>.patch, one patch per idea. Check that it applies to a clean 1c82b25 and that the harness tests pass.
- Commit on branch candidate in small steps, naming each file. Never use git add -A, git add ., git stash, or git commit without file names: other sessions share this folder.
- Then run git push origin candidate. If Git says another command holds a lock, wait and try again. If the push is refused because the remote is ahead, do not force it, rebase or merge. Say so in your last message.
- Before each push, check your files for passwords, sign-in tokens, customer names and private chat text. The repository is on GitHub.
- Finish by setting your row in the README to Done, with one sentence on what you found. Commit and push that too.
```

## Prompt 1: telling a real change from luck

```text
Topic: how do we tell that a small harness change helped, when runs vary a lot?

Known here: three pairs of runs gave token ratios of 0.56, 1.25 and 2.41. An AI reader scored the same message from 0 to 78 out of 100. About 557 graded runs are saved under private/discern/campaigns.

Find out: which test designs give the most information from 5 to 30 runs. How to check an AI judge against a person. How many repeat readings give a steady score. When it is fair to stop early.

Test, mostly without a model:
- Use the saved runs to simulate comparing two identical builds. How often does each test design wrongly report a difference? How large must a real difference be before it is found?
- Find which measures are steady enough to use: scripted command counts, tokens, code measures, planted faults found, reader scores.
- Compare one task repeated many times with many tasks run once.

Deliver: a one-page test recipe for the other sessions, and a list of measures to stop using. Include a small script that takes two sets of results and says "better", "worse" or "cannot tell".
```

## Prompt 2: plain language

```text
Topic: how do we get agents to write reports, plans and notes in everyday language, and keep doing it through a long session?

Known here: my biggest complaint is jargon. Agents invent labels, pack in numbers, and list files instead of findings. The harness already has writing rules and a prose check. A tool-written report line per task looked better on saved sessions, then narrowly missed its live test. Asking workers to send those lines unchanged gave no benefit.

Find out: what timed tests with real readers say about plain writing, handover notes and summaries. What makes AI writing hard to read. Whether style rules fade over a long session, and whether examples, templates or a final rewrite work better than rules.

Test ideas such as:
- The same saved records written up four ways: as now, with a good and bad example in place of the rules, with a fixed template, and with a final rewrite by a fresh model that sees no jargon list.
- Count invented terms, unexplained names and sentences that need a second read. Check that no fact was lost or changed.
- Give me eight short unlabelled reports to rank, with one question each: "what would you do next?" My answer counts for more than an AI reader's.

Deliver: the shortest set of writing instructions that works, two before-and-after examples from real records, and a check that catches jargon without blocking good writing.
```

## Prompt 3: code structure and upkeep

```text
Topic: which parts of a harness make agents write simple, well-structured code that is easy to change later?

Known here: I dislike deeply nested functions, tangled structure and code nobody can maintain. The harness limits files to 800 lines and blocks repeated code, but neither stops a tangled function. In two sessions on one small program, about 75% of the measured complexity sat in a few functions, with or without the harness. The harness has the same fault: in its own code, 94 lines in three files run past 160 characters, and the longest is 731.

Find out: which measures predict that code is hard to change, once size is allowed for. How agent-written code decays over many changes. What works best: rules, example files, a linter, a plan of the modules before coding, or a tidy-up step after the tests pass. When do limits make agents split code badly?

Test ideas such as:
- One small program built through four successive changes, under: no harness, the harness now, the harness with a nesting and function-length warning, and the harness with a short tidy-up step.
- Then give each finished program to a fresh worker with one new change. Measure tests passed, lines touched, files opened, tokens and nesting. This shows upkeep better than a style score.
- Show me three unlabelled pairs of code and ask which I would rather maintain.

Deliver: at most four code rules worth having, saying for each whether to warn or block. Name the current checks to drop. Propose a file layout for the harness's own rewrite that follows those rules.
```

## Prompt 4: long work and handover

```text
Topic: how should work that lasts hours or days be split between sessions without losing the thread?

Known here: the whole conversation is sent again at every step, so long sessions cost more. Plain Luna used 0.20 million tokens per task in fresh sessions and 0.46 million in long queues, but those runs were at different times. Tests so far used three-item queues with no crash, change of plan or takeover.

Find out: what controlled comparisons say about one long session, a fresh session per task, and a lead session with helpers. What gets lost in a handover. Which saved facts let a new session carry on correctly.

Test ideas such as:
- The same six-item queue, run in one session and in a fresh session per item. Compare tokens, results, repeated work and forgotten instructions.
- Cut the handover note down one part at a time until a fresh session fails. What is left is the least that must be saved.
- Stop a session halfway through an item, change my instructions, and have a new session take over. Score by script: did it obey the change, repeat finished work or lose anything?

Deliver: the least a handover must hold, when to start a fresh session, and what the queue should do by itself after a crash.
```

## Prompt 5: records a stranger can check

```text
Topic: how do we keep the record of what was done, where and why, while making it shorter and harder to fake?

Known here: this is what I like most, so do not weaken it. Saved file hashes revealed that 10 of 85 results changed after their task was closed. But agents often name a check that only shows a file opens, not that its result is right. The project's audit.md covers earlier findings.

Find out: which parts of a record help a reviewer find faults, from software provenance, lab notebooks, clinical audits and incident reviews. How often agents misreport their own actions. What a tool can record by itself, and what an agent must explain.

Test ideas such as:
- Plant eight kinds of fault in finished boards: changed result, missing commit, check never run, check that proves nothing, wrong file, missing reason, contradictory summary, lost owner instruction. Include clean boards.
- Give a fresh worker the current record, a short version, and Git history alone. Measure faults found, false alarms and tokens.
- Remove one field at a time. A field that never helps anyone find a fault is a candidate to drop.

Deliver: a record I can read in one minute, with details an auditor can open. List each field, who fills it in, and the fault it catches.
```

## Prompt 6: a queue that changes its plan

```text
Topic: how should a queue react when a result is unclear, surprising or changes what is worth doing next?

Known here: this is the queue's weakest point. An item closed as failed or inconclusive still releases a later item that only waits for it to finish. "Inconclusive" also satisfies a wait for a result. Nothing asks what the result means. Sessions can already propose, add, reorder and skip items by hand.

Find out: how adaptive experiments, incident response, project replanning, workflow engines and planning agents decide between carrying on, investigating and stopping. What stops endless investigation. When replanning helps agents and when it makes them drift.

Test ideas such as:
- A short "what now?" step whenever an item closes as failed or inconclusive, or contradicts an earlier result. The session must choose one: carry on and say why, add a small investigation that runs next, change or drop later items, or ask the owner. The choice and reason go in the record.
- A rule in the tool that holds the items depending on an unclear result until that choice is made.
- A limit on added work, for example two follow-ups per original item and a share of the token limit.
- Script ten queues with planted surprises: a failed set-up, two results that conflict, a finding that makes a later item pointless, a harmless oddity. Compare the queue now, the step as an instruction only, and the step enforced by the tool. Score by script whether it investigated what mattered, ignored what did not, and stopped.

Deliver: the smallest rule that fixes "that happened, moving on", the exact commands and wording, and how I can see every change of plan and its reason.
```

## Prompt 7: ready-made flows

```text
Topic: can I describe a flow in one sentence and have the queue build and run it?

Example: "Use several models to review this document, combine the reviews into a list of key actions, then carry out the actions." That should become: one planning task that writes the prompts, three reviews sent to models I choose, one task that combines them, then a task for each agreed action. The last part cannot be known at the start, so the queue must grow from the combined list.

Known here: an item can name a model and can wait for several others. But there is no single command for this shape, no way to add steps from a result, and the queue does not start any model. Someone has to launch each worker.

Find out: which shapes help in controlled studies: independent reviews then a merge, debate, plan then do, or one strong model alone. Whether different models add more than repeating one. What a merge step loses, such as a correct minority view. How workflow tools describe such flows simply.

Test ideas such as:
- Write three flows as short plain files: review and act, research then decide, and build then check. See whether the current queue can hold them, and list what is missing.
- Build the smallest version of "plan, three reviews, merge, act" with scripted stand-in workers first. Check that reviews stay independent, one failed review does not block the rest, and actions trace back to the review they came from.
- Then review one real document containing planted faults. Compare one reviewer, three runs of one model, and Luna with Haiku. Measure faults found, false alarms, faults lost in the merge, and tokens.

Deliver: how I would ask for a flow in one sentence, the file format, how a model is chosen and started in Claude and in Codex, and when the harness should use one task instead of a flow.
```

## Prompt 8: one plan for the smaller harness

```text
Topic: turn the seven result pages in docs/harness-investigation/redesign into one plan for a smaller harness. Run no model tests. If a page is missing, say what the plan cannot settle without it.

1. Say what the results agree on, where they conflict, and which rest on weak evidence.
2. Sort every current part into keep, change, move out or drop, with the reason. Start from: the bundled skills, the bundled agents and night-shift go.
3. Design the new core around the task board and the queue: what is saved, the fewest commands, how the plan changes, how flows are described, and how a new session takes over.
4. Show the file layout. No function nested more than three levels. Each file does one job that can be stated in a sentence.
5. List the existing tests that must still pass, so fixes for real faults are not lost. Say which tests go with the parts being dropped.
6. Give a build order of small steps. Each has one test, a rule for keeping it, and a way back. Say when old boards move over.
7. Compare the plan with using no harness. Say which kinds of work should skip it.

Check which patches in docs/harness-investigation/redesign/patches can be used together.

Write docs/harness-investigation/redesign/plan.md in two pages of plain English. Do not build anything. Commit and push it as the opening block says. End with the decisions only I can make.
```
