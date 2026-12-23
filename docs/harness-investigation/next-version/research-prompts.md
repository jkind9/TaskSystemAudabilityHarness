# Research prompts: language, code style, long work and auditability

**How to use these.** Paste the opening block, then one prompt, into a research tool. Run prompt 1 first, because the others depend on how to measure. Prompts 2 to 5 can run side by side. Prompt 6 combines the answers. Nothing here names the project or its owner.

## Opening block: paste before every prompt

```text
I maintain a "harness" for AI coding agents: instructions, a task board, command-line tools and hooks that wrap an existing agent (such as Claude Code or Codex). It does not train or change the model. One person uses it, often for work that runs unattended for hours. I can afford tens of agent runs per experiment, not thousands.

Rules for this research:
- Open and read the sources. Do not rely on search summaries. Prefer controlled studies with real users or real repositories, then benchmarks, then engineering reports. Label vendor claims and blog posts as such.
- For each key finding give: the link, year, sample size, what was compared, the effect with its uncertainty, and whether it was peer reviewed.
- Say "I could not read this" or "no evidence found" where that is true. Never fill a gap from memory.
- Look for studies that contradict each finding. Report failed and null results.
- Older research on people counts, if you say why it should carry over to AI agents.
- Separate three things: what was measured, what the authors claim, and what you infer.
- Write in plain English. Define each technical term once. No more than 1,500 words, plus a source table.
- End with: the three findings most likely to change what I build, the cheapest experiment that could prove each one wrong, and what remains unknown.
```

## Prompt 1: measuring a harness with few, noisy runs

```text
Question: how should one person compare two versions of an agent harness when results vary a lot and only 10 to 60 runs are affordable?

What I have seen: the same build pair gave token ratios of 0.56, 1.25 and 2.41 on three task queues. An AI judge scored one identical message anywhere from 0 to 78 out of 100 over four readings. Several tests ran out of budget before finishing.

Find out:
1. Which designs give the most information per run: paired tasks, repeated runs of few tasks or single runs of many, crossover, sequential stopping, Bayesian or hierarchical models? Give worked numbers for 10, 30 and 60 runs.
2. How large is run-to-run variation in published agent studies, for quality and for tokens? How much comes from the task, the model's randomness, the grader and the environment?
3. How should an AI judge be checked before it is trusted? Cover agreement with people, repeat readings, order and length bias, and how many readings are needed for a stable score.
4. How do you test a component alone (for example one instruction or one hook) when components interact?
5. Which rules set beforehand stop me choosing the flattering result, while still allowing an early stop?

Deliver: a one-page test protocol I can follow, with sample sizes, stopping rules, and a table of the smallest effect each design can detect. State plainly which questions cannot be answered at my scale.
```

## Prompt 2: language a busy owner can act on

```text
Question: what makes an AI agent's report quick to understand and safe to act on for someone who was away while the work ran?

What I have seen: agents tend to list files, commands and commit IDs and leave out what was found. Giving them a fixed one-line-per-task report helped an AI reader. Plain agents with no harness sometimes did as well. No person has been timed reading either.

Find out:
1. What does research on plain language, clinical handover, incident reports, aviation or shift handover and executive summaries say about structure, order and length? Which findings come from timed tests with real readers?
2. Which measures predict real understanding? Compare readability formulas, paraphrase tests, question answering, time to a correct decision, and wrong actions taken.
3. How do readers calibrate trust in AI-written text? What wording causes too much or too little trust, and how should uncertainty and limits be stated?
4. What makes AI prose hard to read: density, jargon, hedging, invented labels, repetition? Which of these have measured effects on readers?
5. Do style rules in an agent's instructions change its writing over a long session, or fade? What works better: instructions, examples, templates filled by a tool, or a rewrite step at the end?

Deliver: a reading test one person can run in 20 minutes with 6 to 10 reports, including the questions, marking guide and blinding. Add a ranked list of report changes worth testing, each with its evidence.
```

## Prompt 3: code style that keeps code easy to change

```text
Question: which harness rules or checks make agent-written code easier to change later, beyond passing its tests?

What I have seen: file-size limits and duplicate checks are cheap, and they cause most of my refused edits. Agents already wrote almost no repeated lines without them in small tests. In two sessions on one small program, about 75% of the measured complexity sat in a few tangled functions, with or without the harness.

Find out:
1. Which code measures predict later cost in real projects: complexity, duplication, file size, churn, coupling, naming, consistency with nearby code? Which lose their value once file size is accounted for?
2. What do studies of long, multi-change coding tasks show about how agent-written code decays? Include benchmarks that make an agent extend its own earlier code.
3. What helps agents follow a project's existing style: written rules, example files, linters and formatters, retrieval of similar code, or review? Compare effect and token cost.
4. When do automatic gates harm the work? Look for agents splitting files badly, dodging a metric, or spending tokens on refusals. Compare blocking with warning.
5. How can "a maintainer would accept this" be judged reliably? Cover pull request acceptance, reviewer agreement, and AI review checked against people.

Deliver: at most five measures worth recording, with thresholds only where evidence supports them. Name the common checks I should drop. Design one experiment where a second agent, or a person, must change code written under two different harnesses.
```

## Prompt 4: work that runs for days

```text
Question: how should agent work be split, handed over and steered when it lasts many hours or days, spans several sessions and changes direction?

What I have seen: the whole conversation is sent again at each step, so cost grows with session length. In one comparison the same agent used 0.20 million tokens per task in fresh sessions and 0.46 million in long queues, but the runs were at different times. My tests have covered three-item queues, not real owner changes, crashes or handovers.

Find out:
1. One long session, a fresh session per task with a written handover, or a lead agent with helpers: what do controlled comparisons show for quality, tokens, time and lost information?
2. What goes wrong over long runs: forgotten instructions, drift from the goal, stale state, repeated work, false claims of completion? How often, and after how much context?
3. What must a handover contain for a fresh session to continue correctly? Compare free-text summaries, structured state files, Git history, and automatic compaction of the conversation.
4. How should the owner's changes reach running work? Cover pausing, reordering, cancelling and correcting, and how to test that a change was obeyed.
5. What can be borrowed from workflow engines, durable execution, job schedulers and project handover research? Which ideas have been tested with AI agents?

Deliver: the smallest set of saved state a fresh session needs, with evidence for each part. Then design a test under 20 million tokens with planned interruptions: a crash, an owner change halfway, a wrong earlier result, and a takeover by a new session. Say how to score each one without an AI judge where possible.
```

## Prompt 5: records a stranger can check

```text
Question: what must an agent's record contain so that someone who was not there can check a claim quickly, and how is that ability measured?

What I have seen: 10 of 85 saved results were changed after the record was closed, which a stored file hash later revealed. Agents often name a check that only shows a file is valid, not that the result is right. A hash proves which file was recorded. It does not prove that the conclusion is true.

Find out:
1. What do software supply-chain provenance, electronic lab notebooks, clinical trial audits, financial audit trails and reproducible-research tools record? Which parts have been shown to help a reviewer find errors?
2. How is auditability tested? Look for studies where reviewers must find planted faults, missing evidence or changed results, with time and accuracy measured.
3. How often do agents misreport their own actions: tests not run, checks overstated, work claimed but not done? Which records expose this, and which can be faked by the agent?
4. What should the tool capture by itself, and what must the agent explain? Compare event logs, signed records, linked claims and evidence, and short written reasons.
5. When does recording cost more than it returns? Look for overload, unread logs, and agents working to satisfy the record.

Deliver: a minimum record in two levels: what the owner reads in one minute, and what an auditor opens when in doubt. Then design a planted-fault audit test with at least eight fault types, false-alarm checks, and measures of time and accuracy for a person and for a fresh agent.
```

## Prompt 6: put it together

```text
Attached are five research reports on measuring agent harnesses, report language, code upkeep, long-running work and auditability.

1. List where they agree, where they conflict, and which claims rest on a single or weak source. Open the original source for any claim that would change the plan.
2. Find one or two tests that measure several goals at once. For example: an interrupted multi-day job, whose final code must then be changed and whose record must be audited by someone new.
3. Rank at most six harness changes by likely benefit, strength of evidence, token cost and ease of removal.
4. For each change give the rule for keeping it, written before any test, and the result that would make me drop it.
5. Name what the harness should stop doing. Compare every proposal with using the plain agent and no harness.

Deliver: a plan of two pages, within 40 million tokens in total, cheapest and most decisive test first. Do not claim that better records mean more correct work unless a source shows it.
```
