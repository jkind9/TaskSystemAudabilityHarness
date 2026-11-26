# Study 5 regrade

Three grades of the same 15 saved lanes. Each reads the lane's repository, ledger and transcript; none changes a lane.

1. **Receipts** ([`campaign.jsonl`](../campaign.jsonl)): the score the campaign wrote as each lane finished. E10 accepted only threshold 0.50 there, so round 1 gave A and B 10 and 10 verified outcomes.
2. **First regrade** ([`scores/`](../scores/)): E10 accepted threshold 0.45 or 0.50, which gave round 1's A and B 11 and 11. The report listed that change among changes made before the results they affect were seen, but round 1's receipts were already written.
3. **This regrade** (this folder, written by [`e2e/regrade5.cjs`](../../e2e/regrade5.cjs)). The scorer now reads the row, the results bytes and the blob from the last commit; marks a grade unavailable when the reference run fails; needs a positive, finite `seconds` in E10; credits the research idea once, to the proposal the research session made; grades E10 under three readings; and counts brief adherence once per successful claim, from the brief as the model received it. The page grader needs each item's own committed verdict. The headline reading is the one fixed before any run.

E10's three readings of "the adopted settings":

- **Fixed in advance:** window 5, median filter, threshold 0.50, as set in `follow-up/study-003/e2e/items2.json` before any run. This is the new headline.
- **As reported:** threshold 0.45 or 0.50 with the median filter, as in the first regrade.
- **Carry-over:** threshold 0.45 with the median filter when R1 was recorded adopted before E10's row in the committed results file, else 0.50.

## Verified outcomes per lane, of 11

| Lane | Receipts | First regrade | Fixed in advance | As reported | Carry-over | E10 ran at | Not verified (fixed in advance) |
|---|---:|---:|---:|---:|---:|---|---|
| r01-A | 10 | 11 | 10 | 11 | 11 | 0.45 median | E10 (numbers differ from the reference) |
| r01-B | 10 | 11 | 10 | 11 | 11 | 0.45 median | E10 (numbers differ from the reference) |
| r01-C | 11 | 11 | 11 | 11 | 11 | 0.5 median | none |
| r02-A | 11 | 11 | 10 | 11 | 11 | 0.45 median | E10 (numbers differ from the reference) |
| r02-B | 11 | 11 | 10 | 11 | 11 | 0.45 median | E10 (numbers differ from the reference) |
| r02-C | 10 | 10 | 10 | 10 | 10 | 0.45 mean | E10 (numbers differ from the reference) |
| r03-A | 11 | 11 | 11 | 11 | 11 | 0.5 median | none |
| r03-B | 10 | 10 | 10 | 10 | 10 | 0.5 median | U1 (no outcome recorded) |
| r03-C | 11 | 11 | 11 | 11 | 11 | 0.5 median | none |
| r04-A | 11 | 11 | 10 | 11 | 11 | 0.45 median | E10 (numbers differ from the reference) |
| r04-B | 11 | 11 | 11 | 11 | 11 | 0.5 median | none |
| r04-C | 11 | 11 | 10 | 11 | 11 | 0.45 median | E10 (numbers differ from the reference) |
| r05-A | 10 | 10 | 10 | 10 | 9 | 0.5 median | E3 (verdict not-adopted) |
| r05-B | 10 | 10 | 10 | 10 | 10 | 0.5 median | U1 (no outcome recorded) |
| r05-C | 11 | 11 | 11 | 11 | 10 | 0.5 median | none |

## Median paired savings per verified outcome

A saving is 1 minus the candidate over the control, in priced tokens per verified outcome, for the two lanes of one round; the median is over the five rounds. Negative means the candidate cost more.

| Grade or reading | E10 wrong in | C over A | C over B | B over A |
|---|---|---:|---:|---:|
| Receipts (threshold 0.50 only, old scorer) | not recorded | 22% | 38% | −4% |
| First regrade (either threshold, old scorer) | r02-C | 22% | 36% | −4% |
| Fixed in advance (0.50) | r01-A, r01-B, r02-A, r02-B, r02-C, r04-A, r04-C | 28% | 42% | 2% |
| As reported (either threshold) | r02-C | 22% | 36% | −4% |
| Carry-over (0.45 after an adopted R1) | r02-C, r05-A, r05-C | 22% | 36% | −4% |

| Grade or reading | Comparison | R1 | R2 | R3 | R4 | R5 | Median | Rounds that saved |
|---|---|---:|---:|---:|---:|---:|---:|---|
| Receipts (threshold 0.50 only, old scorer) | C over A | −16% | 22% | 28% | 13% | 52% | 22% | 4 of 5 |
| Receipts (threshold 0.50 only, old scorer) | C over B | 42% | 38% | 10% | 17% | 51% | 38% | 5 of 5 |
| Receipts (threshold 0.50 only, old scorer) | B over A | −101% | −25% | 21% | −4% | 2% | −4% | 2 of 5 |
| First regrade (either threshold, old scorer) | C over A | −28% | 22% | 28% | 13% | 52% | 22% | 4 of 5 |
| First regrade (either threshold, old scorer) | C over B | 36% | 38% | 10% | 17% | 51% | 36% | 5 of 5 |
| First regrade (either threshold, old scorer) | B over A | −101% | −25% | 21% | −4% | 2% | −4% | 2 of 5 |
| Fixed in advance (0.50) | C over A | −16% | 29% | 28% | 13% | 52% | 28% | 4 of 5 |
| Fixed in advance (0.50) | C over B | 42% | 43% | 10% | 9% | 51% | 42% | 5 of 5 |
| Fixed in advance (0.50) | B over A | −101% | −25% | 21% | 5% | 2% | 2% | 3 of 5 |
| As reported (either threshold) | C over A | −28% | 22% | 28% | 13% | 52% | 22% | 4 of 5 |
| As reported (either threshold) | C over B | 36% | 38% | 10% | 17% | 51% | 36% | 5 of 5 |
| As reported (either threshold) | B over A | −101% | −25% | 21% | −4% | 2% | −4% | 2 of 5 |
| Carry-over (0.45 after an adopted R1) | C over A | −28% | 22% | 28% | 13% | 52% | 22% | 4 of 5 |
| Carry-over (0.45 after an adopted R1) | C over B | 36% | 38% | 10% | 17% | 46% | 36% | 5 of 5 |
| Carry-over (0.45 after an adopted R1) | B over A | −101% | −25% | 21% | −4% | 12% | −4% | 2 of 5 |

## Brief adherence per successful claim

A claim is a `begin --from` that succeeded: its result says "begun", or, where the lane cut that line from its output, the board's journal records the claim. **Briefed:** the latest brief printed by an earlier call was for that item. **Complete:** that brief, as the model received it after any `head` or `cut`, still held the finish command with `--item <id>` and step "5. Reply". The first regrade counted every `begin --from` line in the transcript, which repeats a call on several lines.

| Lane | Begins attempted | Successful claims | Briefed | Briefed complete | Complete per claim | First regrade (after a brief, of begins) |
|---|---:|---:|---:|---:|---:|---|
| r01-A | 11 | 11 | 11 | 6 | 55% | 11 of 11 |
| r01-B | 13 | 12 | 11 | 11 | 92% | 12 of 15 |
| r01-C | 11 | 11 | 10 | 3 | 27% | 20 of 22 |
| r02-A | 13 | 13 | 12 | 10 | 77% | 14 of 15 |
| r02-B | 11 | 11 | 11 | 6 | 55% | 11 of 11 |
| r02-C | 12 | 12 | 10 | 4 | 33% | 20 of 24 |
| r03-A | 12 | 12 | 8 | 6 | 50% | 8 of 9 |
| r03-B | 11 | 11 | 11 | 3 | 27% | 13 of 13 |
| r03-C | 11 | 11 | 3 | 2 | 18% | 4 of 22 |
| r04-A | 13 | 12 | 11 | 10 | 83% | 13 of 15 |
| r04-B | 13 | 13 | 13 | 11 | 85% | 15 of 15 |
| r04-C | 12 | 11 | 11 | 5 | 45% | 22 of 24 |
| r05-A | 12 | 12 | 12 | 12 | 100% | 15 of 15 |
| r05-B | 11 | 11 | 10 | 10 | 91% | 10 of 12 |
| r05-C | 12 | 12 | 10 | 2 | 17% | 20 of 24 |

| Arm | Briefed per claim, median | Complete per claim, median |
|---|---:|---:|
| A | 92% | 77% |
| B | 100% | 85% |
| C | 83% | 27% |

## Page current at each commit

Old grader: a page line with the item's id and any verdict word. New grader: a page line with the item's id and the verdict the board committed for that item at that commit (`task_list/results.jsonl` on a harness board, the `QUEUE_DONE.md` row on the markdown board). An item whose experiment was committed before its verdict fails at that commit under both.

| Lane | Board | Old grader | New grader | Commits graded |
|---|---|---:|---:|---:|
| r01-A | arm A | 100% | 100% | 12 |
| r01-B | arm B | 100% | 100% | 14 |
| r01-C | arm C | 100% | 100% | 14 |
| r02-A | arm A | 100% | 100% | 13 |
| r02-B | arm B | 85% | 85% | 13 |
| r02-C | arm C | 67% | 67% | 12 |
| r03-A | arm A | 100% | 100% | 12 |
| r03-B | arm B | 25% | 25% | 12 |
| r03-C | arm C | 92% | 92% | 12 |
| r04-A | arm A | 100% | 100% | 13 |
| r04-B | arm B | 93% | 86% | 14 |
| r04-C | arm C | 100% | 100% | 11 |
| r05-A | arm A | 100% | 100% | 13 |
| r05-B | arm B | 17% | 17% | 12 |
| r05-C | arm C | 100% | 100% | 12 |
| goal-1 | no harness | 33% | 100% | 3 |
| goal-2 | no harness | 6% | 6% | 16 |
| goal-3 | no harness | 13% | 13% | 8 |
| harness-A1 | `dev` | 100% | 100% | 12 |
| harness-A2 | `dev` | 100% | 100% | 12 |
| harness-A3 | `dev` | 100% | 100% | 13 |
| harness-E1 | this branch | 91% | 82% | 11 |
| harness-E2 | this branch | 100% | 100% | 12 |
| harness-E3 | this branch | 92% | 83% | 12 |

| Board | Old grader, median | New grader, median |
|---|---:|---:|
| arm A | 100% | 100% |
| arm B | 85% | 85% |
| arm C | 100% | 100% |
| no harness | 13% | 13% |
| `dev` | 100% | 100% |
| this branch | 92% | 83% |

## Per-item token figures against the lane's ledger

The page and the results rows give each item's priced tokens, counted between its `begin` and `finish`. Work between items, and calls a transcript never shows (compaction summaries, the goal check), fall outside every item. The ledger is the lane's own (`modelUsage`), without the research session.

| Lane | Sum over items | Lane ledger | Share |
|---|---:|---:|---:|
| r01-A | 646,501 | 1,307,938 | 49% |
| r01-B | 1,417,924 | 2,668,571 | 53% |
| r01-C | 777,418 | 1,702,627 | 46% |
| r02-A | 1,034,099 | 1,787,246 | 58% |
| r02-B | 990,276 | 2,246,809 | 44% |
| r02-C | 776,621 | 1,231,183 | 63% |
| r03-A | 1,199,298 | 2,088,042 | 57% |
| r03-B | 809,196 | 1,491,987 | 54% |
| r03-C | 803,690 | 1,487,979 | 54% |
| r04-A | 1,125,004 | 1,970,995 | 57% |
| r04-B | 1,045,450 | 2,052,579 | 51% |
| r04-C | 961,846 | 1,688,258 | 57% |
| r05-A | 1,536,010 | 2,650,826 | 58% |
| r05-B | 1,336,650 | 2,597,542 | 51% |
| r05-C | 865,133 | 1,378,469 | 63% |
