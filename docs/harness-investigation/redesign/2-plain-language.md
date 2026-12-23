# Put the decision where the reader starts

## What to do, and why

Try this wording at the end of a long session, when writing a report, plan or handover.

> Lead with what to do next and why. Say what could change that decision. Give versions ordinary names and link the record for details.

## What we knew

The harness keeps task records and helps agents work through a queue. A reader returning to a finished queue needs to know which results to use. The tool can fill in missing figures but cannot decide what they mean. In [three saved messages](../next-version/r2-report.md), copying its lines unchanged scored 54% against 55% as sent. The same model reader gave different answers across readings. We cannot pick a winner from that gap.

## What the research says

- [Labrador and Ipsos, 2025 report](https://www.labrador-transparency.com/wp-content/uploads/2025/11/Plain-language-study-x-Ipsos-BVA-2025.pdf), a commercial study without peer review, surveyed 503 US adults in 2020. Each saw three of eight company texts. About 60% read a plain 100-word passage in under 30 seconds, nearly half again as many as for ordinary wording. The study did not isolate sentence order.
- [Salzwedel and colleagues, 2013](https://pubmed.ncbi.nlm.nih.gov/23360810/), peer reviewed, filmed 120 handovers after surgery, 40 before and 80 randomly assigned with or without a checklist. Median information passed on rose from 32.4% to 48.7% with the list. Time rose from 86 to 121 seconds. Instructions alone showed no gain. A spoken handover differs from a written note.
- [A 2022 peer-reviewed review](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0268789) found 33 empirical papers on plain summaries. Readers sometimes preferred graphics without learning more. Some plain summaries beat scientific abstracts on understanding. The studies differed too much to give one effect size.
- [Reinhart and colleagues, 2025](https://www.cmu.edu/dietrich/computational-humanities/news/large-language-models-writing-text), peer reviewed, started with 12,000 human texts in each of two collections. Models turned verbs into nouns 1.5 to 2 times as often as people. That can hide who did what. The study measured style, leaving the cost to readers unknown.
- [Measuring instruction stability, 2024](https://arxiv.org/pdf/2402.10962), published at the peer-reviewed COLM conference, tested 200 pairs of instructions in one experiment. Llama 2 followed its original instructions less often within eight exchanges (figure 3). This included format rules. No evidence found that these writing rules fade at the same rate here, or that examples, a fixed form or a fresh model rewriting the answer consistently beats a short reminder.

## What we tested

[Rules set before testing](../../../tools/redesign/2-language/plan.md) · [Eight reports to rank before reading further](../../../tools/redesign/2-language/read.md)

**Move only the decision sentence.** I wrote two versions each from records 159, 163, 164 and 165. Reject if any sentence changed or the decision stayed as far down. Words before the decision fell from 20, 25, 30 and 30 respectively to zero in each. All four pairs had identical sentences. I checked the claims against the records. Placement passed. The notes omit details from the full records. No reader has measured rereading or understanding here.

Two excerpts show how to write the notes. The rewrites include the recorded decision.

- [163](../next-version/r2-reader.md) — “1c82b25 44% and fa2be3b 22% after the control, 22 points apart, 30 needed” → Hold the change. After allowing for lucky answers, the new version scored 44% and the overnight version 22%. The gap needed to reach 30 percentage points.
- [165](../next-version/r2-reviewer.md) — “5 of 12 weak answers flagged, 4 of 12 good answers flagged” → Drop the separate reviewer. It questioned five of twelve weak answers and four of twelve good ones. We needed at least seven and at most two respectively.

**Warn on two different seven-character Git codes in one sentence.** Require both planted hits, silence on six controls and a hit on saved check 163. Got 2/2 and 0/6 false alarms. For records 159 through 165 the raw warnings were 0, 0, 0, 0, 1, 0, 0. All seven saved lines escaped. The prose check skips code, and `finish` checks before inserting the line. Failed and undone. The script can still flag a draft before formatting. It cannot tell whether names were explained, catch every invented label or judge a sentence hard to read.

Run `node tools/redesign/2-language/check.cjs --draft note.md` on a draft. It asks you to name the versions and leaves the text alone. Even a clear comparison with two codes can trigger it, so it never blocks publication.

## Decisions for the new harness

| Keep, change, drop or add | What exactly | Evidence, and how strong | Patch file, or none | Files it touches | Tests that must pass | How to undo it |
|---|---|---|---|---|---|---|
| Keep | Let workers edit reports and link the evidence | Weak, three messages | none | task-system/lean.js | Keep limits and record links | Restore original lines |
| Change | Try the three sentences above at handover | Placement only, four pairs | none | Writing instructions | Owner finds next action without losing a limit | Remove reminder |
| Drop | Warning inside the prose check | Direct miss on 163 | none | checks/prose.cjs | Catch saved example, leave code alone | Already removed |

## Not settled

Give the owner's next actions and rankings more weight than model scores. Repeated stories may help recall. Try unseen notes next. Compare first and last notes with and without the reminder on the same long queue. Count unexplained terms, rereads and missing facts separately. Only the owner can say which names need explaining.

## How to repeat it

Use harness `1c82b25` in `private/lab-2-language`. Run `node tools/redesign/2-language/check.cjs --reports` from the review root. Compare with [all counts](../../../kept-data/redesign/2-language/results.txt). The script reproduces the discarded rule. With it in the lab, `node tools/redesign/run-harness-tests.cjs private/lab-2-language` passed 447, skipped two and failed none. Task 166 held the model turn during planning. Neither test needed model workers. Estimated and actual worker use was zero tokens.
