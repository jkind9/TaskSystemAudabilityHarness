# Can a stranger open the result we claimed?

## What to do, and why

Fix the commit link because five saved reports would send a reader to the wrong answer.
Show the finding, reason, limit and check beside the owner's request.
Keep the full record behind that short view so readers can challenge each claim.

## What we knew

The harness closes a task with a written account and can save a fingerprint of its result. [Earlier checks](../next-version/next-evidence.md) found 10 changed files among 85. They did not open every cited version. A check can also pass while proving little. Parsing a file says nothing about its count. Matching command text alone [missed three real runs](../next-version/final-analysis.md). The [audit](../audit.md) separates finding a claim from verifying it.

## What the research says

- [Failure-Transparent Agents](https://arxiv.org/abs/2609.35732) (2026 preprint, no peer review established) fixed tool failures on 100 tasks. Across six models and 3,600 responses, false success fell from 22.8% normally to 9.3% with instructions and 0.8% with required evidence fields. These were blocked tasks. No evidence found for a general rate on everyday work.
- [Cochrane](https://www.cochrane.org/evidence/CD000259_audit-and-feedback-effects-professional-practice) (2025, peer reviewed) found a median 2.7 percentage point gain in desired practice with audit and feedback versus control across 558 outcomes in 177 studies. Highlighting priorities helped. More indicators showed no clear benefit. In a [2016 randomized trial](https://link.springer.com/article/10.1186/s13012-016-0516-1) (peer reviewed, 18 centres, 14,847 patients), teams received feedback on different parts of rehabilitation. No clinical gain emerged despite data completeness improving 4.5% per year.
- [SLSA 1.2](https://slsa.dev/spec/v1.2/verifying-artifacts) (2025) checks the file fingerprint and who vouched for it. [Lab notebook guidance](https://journals.plos.org/ploscompbiol/article?id=10.1371%2Fjournal.pcbi.1004385) (2015) keeps purpose and method together. [Google incident reviews](https://sre.google/sre-book/postmortem-culture/) (2016) retain impact, cause and follow-up. These are guidance, without comparative samples or measured effects. No peer-reviewed estimate found for how many faults these fields uncover.

## What we tested

[Rules set first](../../../tools/redesign/5-records/rules.md) · [Every result](../../../kept-data/redesign/5-records/results.txt)

**1. Which commit? Passed.** Git lists both old and new file versions. Take only the new column. Require correct links on all six cases, no replay losses and a passing suite. Both builds found the original and restored file and withheld credit before commit and at a missing path. The old lookup cited the replacement after replacement and again after deletion. Both now open the original. The first fix returned long IDs and failed the short ID test. Restoring short IDs passed.

For each saved task we asked Git for the file object at the cited commit and path. Of 85, 74 matched both ways. Rows 5, 41, 66, 86 and 98 went from wrong to exact. Six had no citation either way. The earlier count of one uncommitted result covered only 75 unchanged files. Matching bytes does not date the work or prevent someone rewriting both evidence and record.

**2. Short view. Passed for clues only.** Change only what readers see. Require under 100 words, no warning on clean work, more visible differences than either alternative and none lost. The 30-word example gave eight differences against a clean copy. The existing closing message gave three and Git history with file names gave one. All three clean comparisons matched.

> Count distinct IDs (request 1). Duplicates inflate totals. Found 7. One day only. count.json matches 1939474. Compare with seven hand-listed IDs. Exit 0. Open task 1 and its check log.

| Field | Who supplies it | Fault whose only difference disappears without it | Also visible in |
|---|---|---|---|
| Request and reference | Owner, tool preserves agreed text | Lost instruction | Neither |
| Why | Worker | Missing reason | Neither |
| Finding | Worker | Says nine when file says seven | Closing message |
| Result path | Tool from selected file | Wrong file with identical bytes | Neither |
| File status | Tool compares fingerprints | Changed result | Closing message |
| Commit | Tool | Missing commit | Both |
| What was tested | Worker explains the comparison | Syntax only | Neither |
| Run evidence | Tool | Never run, shown as unknown | Neither |
| Limit | Worker | None planted | — |
| Detail link | Tool | None planted | — |

We varied fields in memory over a temporary Git history. The run log and request were simulated. A changed sentence alone cannot reveal which number is right. Keep the existing saved figures alongside the claim. Open the task for the dated plan, later instructions, file list and remaining action. Open the check log for command, inputs, exit and output. Label a worker's account separately. Never infer that a missing log proves a skipped check.

## Decisions for the new harness

| Keep, change, drop or add | What exactly | Evidence, and how strong | Patch file, or none | Files it touches | Tests that must pass | How to undo it |
|---|---|---|---|---|---|---|
| Change | Cite the commit holding the bytes | Direct, five repairs | [Patch](patches/5-receipt.patch) | task-system/evidence.js and tests/test_evidence.js | Six cases, 85 replays, suite | Reverse patch |
| Keep | Full evidence and limits | Direct for changes, limits untested | None | results.jsonl, checks/, done/ | Recheck changes and missing logs | Keep existing format |
| Add | Trial the short view | Eight examples, weak for reading | None | closing-report.js | Timed readers retain fault detection | Keep current message |

## Not settled

Give fresh readers matched clean and faulty boards in mixed order. Count correct challenges and false alarms after 60 seconds and again after opening details. No timed reading or model comparison here. Only the owner can decide which instructions may be published. Default to an approved summary and private reference.

## How to repeat it

Use lab `private/lab-5-records` at `1c82b25`. From the study root run these commands once on a fresh copy. Replay needs private/discern/campaigns/night-final and its saved repositories. Row numbers start at one. Temporary commits vary. No new model runs, zero worker tokens.

```sh
git -C private/lab-5-records worktree add --detach ../topic5-base 1c82b25
git -C private/lab-5-records apply ../../docs/harness-investigation/redesign/patches/5-receipt.patch
node tools/redesign/5-records/check.cjs
node tools/redesign/run-harness-tests.cjs private/lab-5-records
```

Patch applied cleanly in the dry run. Suite ran on the lab changes. 448 passed, two skipped, zero failed.
