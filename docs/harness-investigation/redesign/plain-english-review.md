# Plain English for harness reports

Test a short instruction at the point where the agent writes a report. Keep one example as a separate option. A permanent second writer would add a model call to every report. We have no evidence that this would pay for itself.

This one-off review covers public writing guidance, research and the project's earlier tests. It changes no harness instructions, benchmark or acceptance rule.

## Where readers struggled

- [Early model readers](../overnight-2026-12-23/bench-english.md) answered only 22% of questions correctly for the version with the shortest sentences. Each version had six reports.
- [Reports reconstructed from 12 saved sessions](../next-version/next-report2.md) scored 72% against 24% after subtracting scores for mismatched reports. Readers also relied on 3 of 15 weak results, up from 0 of 15. The original reliance rule would have failed.
- [Ten live reports](../next-version/r2-reader.md) yielded a 22 percentage point gain against a target of 30. One empty reply counted as nine wrong answers. The miss stands. [Requiring verbatim output](../next-version/r2-report.md) also missed both tests.

Those readers were models. We still lack a human reading result for this build.

## What the research supports

**Write for a decision.** The [SEC handbook](https://www.sec.gov/pdf/handbook.pdf#page=8) starts with a specific reader. The [US National Archives](https://www.archives.gov/open/plain-writing/10-principles.html) advises putting the point first and explaining specialist terms. [Technical Writing Essentials](https://pressbooks.bccampus.ca/technicalwriting2ed/chapter/importanceverbs/) shows how to keep the actor close to the verb. Prefer “the test missed two files” to “two omissions were identified”. These are editorial recommendations.

**Test understanding directly.** In a [randomised trial](https://pubmed.ncbi.nlm.nih.gov/25034199/), 143 people completed five questions on effects and evidence quality. Average accuracy was 53% with the revised summary and 18% with the old one. The authors changed the presentation and content together. A [preprint covering 4,563 participants](https://arxiv.org/pdf/2505.01980#page=7) reports that model simplification raised open-book accuracy from 44.3% to 48.2%. The 95% interval for the gain was 1.6 to 6.3 percentage points. Neither study isolates a single rule for a harness.

**Give examples a separate test.** [OpenAI's prompting guide](https://developers.openai.com/api/docs/guides/prompt-engineering) describes how examples steer responses. A [document simplification preprint](https://arxiv.org/abs/2608.05447) found gains varied by model. [Meng and Yang](https://aclanthology.org/2026.emnlp-main.2306/) found that prompts gave limited control over reading difficulty. In [Agrawal and Carpuat's human evaluation](https://aclanthology.org/2024.tacl-1.24/), readers marked at least 14% of questions unanswerable for the best supervised system. They also marked 12–14% unanswerable on human texts. Check the original before attributing an omission to a rewrite.

## What to try

> Write for the person deciding what to do next. Lead with the action and the result that justifies it. Give counts with totals. Say what failed, what remains unknown and why it matters. Name versions by role. Keep the check and evidence link. Use familiar verbs. Preserve exact technical names when needed.

This draft adds 305 characters, about 76 tokens by the project's estimate. That excludes any example and the response. Supply it only when writing the report.

An example from the [first guide trial](../build/build-cut-guide.md) shows why the order matters.

> Hold the guide change. It saved about 831 tokens, but 1 of 452 tests failed and 2 were skipped. The instructions named a command the test did not expect. Upgrading also hid a personal approval rule on both versions. Fix and retest before keeping the change.

That example illustrates the opening only. Keep the command, observed result, limits and record link in their required places.

## A separate pilot, subject to approval

1. Choose 12 fresh cases for a small pilot covering success, failure, missing evidence and conflicting results. Exclude examples, practice tasks and frozen comparison pairs. Before generating reports, seal the source facts, correct actions, questions, scoring rules, budget and stopping rule.
2. Compare current instructions, the draft alone and the draft plus one example. Use identical facts, model settings, tools and output limits in fresh sessions. Keep every attempt.
3. Remove identifying labels and randomise the order. Balance versions across readers so each person sees each case once. Ask what happened, which number supports it, what could make it wrong and what to do next. Record time and rereads. Ask about preference separately.
4. Have an independent checker trace each answer and claim to saved evidence. Count lost qualifications, wrong actions, unsupported claims, broken links and empty responses. Report results per case, uncertainty and total input and output tokens. A faster wrong answer is a failure.

This pilot needs its own authorisation. None of these cases or scores belongs in the frozen comparison.
