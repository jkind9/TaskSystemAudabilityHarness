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

All copies start at harness commit `1c82b25`, which is branch `builds/next` on GitHub. The copies themselves stay on the first PC. Every change worth keeping is in [patches/](patches/).

## Carry on from here

**23 December 2026.** All eight pages are done. The owner has answered the plan's open questions, at the end of [plan.md](plan.md). Next comes a short walk through the plan with the owner, then the build. Nothing has been built or installed.

- **The four patches work together.** Applied to a clean `1c82b25`, they passed the full harness tests: 448 passed, 0 failed, 2 skipped.
- **Mostly script tests.** Only topic 7 ran new model workers, on one document. No person has timed the reports. Nothing here shows that code is easier to maintain, that fresh sessions save tokens, or that agents choose well after an unclear result.
- **The main queue is paused** on the owner's words. Leave it paused while the redesign goes on.

On another PC, follow steps 1 to 3 of [Continue on another PC](../../continue-on-another-pc.md). Then make a working copy of the build and apply the patches, from the top of the checkout:

```sh
git clone --branch builds/next https://github.com/jkind9/TaskSystemAudabilityHarness.git private/redesign-build
cd private/redesign-build
git switch -c redesign
git apply ../../docs/harness-investigation/redesign/patches/3-scan.patch ../../docs/harness-investigation/redesign/patches/5-receipt.patch ../../docs/harness-investigation/redesign/patches/6-hold.patch ../../docs/harness-investigation/redesign/patches/7-add-flow.patch
cd ../..
node tools/redesign/run-harness-tests.cjs private/redesign-build
```

Prompt to paste into the first session there:

```text
Read docs/harness-investigation/redesign/README.md and plan.md in this checkout, then the pages the plan links. Go through the plan with me before building: explain it in plain words, challenge weak evidence, and follow my decisions at the end of plan.md. Ask me only what they leave open. Then turn the agreed plan into a queue of small steps. Build in self-contained bricks with shallow, readable code. Give each step a way back, and a test only where it protects something real. Work on a separate copy of the harness, commit each step, and push to GitHub. Do not install anything until I say so.
```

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
