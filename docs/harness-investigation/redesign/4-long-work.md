# Long work and handover

## What to do, and why

Stay in one session while the next step depends on an unfinished decision.
Start fresh at a checked boundary if the next task stands alone and the board tells you enough to start.
After a crash, rebuild the page from the records and hold the claim until the owner confirms the old session ended.

## What we knew

Each step sends earlier conversation again. Plain Luna averaged 0.20 million tokens per separate task and 0.46 million per task in queues at another time. That cannot tell us what a restart saves. [Three short queues](../next-version/final-analysis.md) gave cost ratios from 0.56 to 2.41 between builds. The board already [checks saved files](../next-version/next-evidence.md) and [protects claims](../next-version/next-steps.md). A claim says who may work. It does not say what changed while they were away.

## What the research says

These are preprints. I could not verify peer review for the versions cited.

- [No Reset, 2026](https://arxiv.org/pdf/2611.41417#page=4) compared persistent and separate sessions on 255 application tasks in 20 sequences and 420 coding tasks in 11 sequences. They repeated each five and three times respectively. GPT-5.4 and Opus 4.6 stayed near their separate scores. DeepSeek v4 Pro lost 5.9 percentage points on average. Agents reused scripts and carried over bad assumptions. Output fell by up to 60%. That excludes repeated input. The coding tasks reset the repository each time.
- [ChainSWE, 2026](https://arxiv.org/abs/2607.02606) kept earlier fixes across 304 issues in 100 chains. [Figure 7 in this 2026 review](https://arxiv.org/pdf/2612.21569#page=19) shows GPT-5.5 solving 49.0% with fresh dialogue and 47.4% with full history. With summaries, keeping dialogue helped instead, from 42.4% to 49.7%. With helpers handling file operations it rose from 35.2% to 43.4%. The other six models averaged within about two points either way.
- [Scaling Agent Systems, 2026 revision](https://arxiv.org/pdf/2512.08296#page=13) tested 260 configurations across six benchmarks. Against one agent, a lead with helpers gained 80.8% on separable finance questions and lost 50.3% on sequential planning. Both are relative changes. Give helpers independent questions. Keep one writer for dependent steps.

No evidence found for a universal restart interval or a minimum note length.

## What we tested

Rules set first in `f27096b`. Three runs gave identical results. These are script decisions, not measures of worker judgement.

1. **Read the shared page after takeover.** In a six-item scratch queue, A and B closed. The first session stopped after saving C in blue, width 7. The planner changed C to amber. Unconfirmed adoption failed as required. After confirmed replacement, the takeover reply alone left the script choosing blue. **Miss.** Adding SESSION.md gave amber. **Pass.** Both choices kept width 7. Only the passing route wrote the result. A and B stayed unchanged, C closed and D was next. We simulated a stop between commands, not a torn write.
2. **Remove one fact.** Seven invented cases required seven actions. With all facts, zero conflicts. Each omission made one pair indistinguishable. **Pass for these cases only.** Without authority we could miss a wait, without current instruction a switch to red, without item identity a move to D, without progress a completed item, without proof a changed input, without draft state a width of 9. The examples deliberately vary one fact each. They establish necessity in those examples, not sufficiency elsewhere.
3. **Check saved contents.** For one scratch answer and each of nine saved answers, require acceptance of the original and rejection of a missing copy and one with a space appended. Presence alone accepted all ten edits. **Miss.** SHA-256 accepted all ten originals and refused all twenty faults. **Pass.** This checks identity only. A wrong answer can match.

## Decisions for the new harness

| Keep, change, drop or add | What exactly | Evidence, and how strong | Patch file, or none | Files it touches | Tests that must pass | How to undo it |
|---|---|---|---|---|---|---|
| Keep | Read current page after confirmed takeover | Direct, one fixture | none | SESSION.md, lean.js | Refuse early transfer, keep A and B, revise C | Hold for manual review |
| Keep | Reuse result hashes | Direct, ten files | none | evidence.js, results.jsonl | Detect edits and absence | Check against commit by hand |
| Change | Split at checked independent tasks | Mixed, indirect | none | Queue guide | Compare equal work and missed instructions | Continue same session |

**Minimum handover for this queue.** Link to the item and its goal, latest instruction and reason, current owner and holds, closed results with paths and checks, and the unfinished file with its next unchecked step. Keep those facts in their existing places. No extra form or patch needed.

**On restart**, refresh with `queue status --full` and read SESSION.md. Compare open claims, closed results and the working tree. If they disagree, keep the draft and stop before repeating work. Never infer permission from silence. After confirmation, replace the runner and adopt the same task. Apply the latest instruction, rerun affected checks and close once. Leave any unrelated hold in place.

## Not settled

Would Luna follow the page unaided or save tokens? A six-task pair repeated three times would cost roughly 11.88 million tokens at the earlier rates, above eight million. Start with three paired two-item trials in mixed order after checking the budget. Count correct completions, repeated edits, missed changes and total tokens. Treat this as a pilot. Only the owner can change takeover authority.

## How to repeat it

At the candidate root with lab-4-long-work at `1c82b25`, run `node tools/redesign/4-long-work/check.cjs` three times. It needs the private next-final campaign under private/discern/campaigns. [Every result](../../../kept-data/redesign/4-long-work/results.txt) lists original, absent and edited in order, 1 for accepted. Saved workers used GPT-6 Luna. New worker tokens estimated and used were zero. `node tools/redesign/run-harness-tests.cjs private/lab-4-long-work` gave 447 passes, two skips and zero failures.
