# Harness redesign: research

**Started 23 December 2026.** The owner wants a smaller harness that keeps the task board, the queue and the record of what was done, where and why. It should use plain words, have simple code, change its plan when a result is unclear, and run ready-made flows.

Eight sessions feed this folder. Each reads up on one topic, tests small ideas on its own copy of the harness, and leaves one page here. The last turns those pages into a plan. The full instructions are in [research-prompts.md](research-prompts.md).

## Pages

| # | Topic | Page | Copy to change | Status |
|---|---|---|---|---|
| 1 | Telling a real change from luck | [1-change-or-luck.md](1-change-or-luck.md) | `private/lab-1-luck` | Done. With 15 different tasks run once per build, the paired test found 88% of simulated 30% token savings. |
| 2 | Plain language | [2-plain-language.md](2-plain-language.md) | `private/lab-2-language` | Done. Moving the decision first saved 20 to 30 words before it appeared in four reports, with reading time still unknown. |
| 3 | Code structure and upkeep | [3-code-structure.md](3-code-structure.md) | `private/lab-3-code` | Done. A 50-line warning missed 21 of 24 functions nested more than three levels deep. |
| 4 | Long work and handover | `4-long-work.md` | `private/lab-4-long-work` | Done. Reading SESSION.md recovered a changed instruction that the takeover reply missed. |
| 5 | Records a stranger can check | [5-checkable-records.md](5-checkable-records.md) | `private/lab-5-records` | Done. The lab fix corrected five wrong commit links in 85 saved records and preserved all 74 correct links. |
| 6 | A queue that changes its plan | [6-changing-queue.md](6-changing-queue.md) | `private/lab-6-changing-queue` | Done. The stricter result wait blocked all four inconclusive files but missed a conflict marked measured. |
| 7 | Ready-made flows | [7-ready-made-flows.md](7-ready-made-flows.md) | `private/lab-7-flows` | Done. The queue ran two agreed actions after one review failed, and voting lost 13 of 27 correct findings on one table. |
| 8 | One plan | [plan.md](plan.md) | none | Done. The four patches fit together, and the plan starts by fixing five wrong commit links before changing how the queue handles unclear results. |

All copies start at harness commit `1c82b25`. They are on this PC only, so a change worth keeping is saved in `patches/`.

## Prompts to paste

Change the number for each session. Run 1 first, 2 to 7 in any order, and 8 last.

```text
Work on harness redesign topic 1. In C:/Users/james/Documents/TaskSystemAudabilityHarness/private/candidate-review, read docs/harness-investigation/redesign/README.md. Then follow the opening block and Prompt 1 in docs/harness-investigation/redesign/research-prompts.md through to the end. I may be away, so make the safer choice and write it down instead of asking. You are done when your page is written, committed on branch candidate and pushed to GitHub, and your row in the README says Done.
```

## Layout for pages 1 to 7

Keep each page under 1,200 words.

1. **What to do, and why.** Three sentences the owner can act on.
2. **What we knew.** Enough background for a reader who has seen no other page.
3. **What the research says.** Findings with links, sample sizes and studies that disagree.
4. **What we tested.** For each idea: the one change, the rule set beforehand, every result, and whether it passed. Include misses.
5. **Decisions for the new harness.** One row per decision:

   | Keep, change, drop or add | What exactly | Evidence, and how strong | Patch file, or none | Files it touches | Tests that must pass | How to undo it |
   |---|---|---|---|---|---|---|

6. **Not settled.** Open questions, the cheapest test for each, and anything only the owner can decide.
7. **How to repeat it.** Harness commit, commands, models, tokens used, and where the scripts and data are.
