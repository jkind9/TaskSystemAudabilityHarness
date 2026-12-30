# Unfamiliar wording is no longer marked as an error

**The offline grader now reports wording it does not know as unresolved.** A true paraphrase is no longer called missing or unsupported. A new review path can settle such wording against the log. All 29 tests pass. An independent check found four gaps in the first version, and all four are repaired.

**This gives no live credit.** Every reviewer in these tests was a script. No person or model read a report. The tests show how the grader handles reviewers' answers. They do not show that real reviewers read well.

**"Supported" does not prove a sentence true.** It means that two named reviewers agreed and the log matched their reading. With two careless scripted reviewers, the independent checker still got 8 false sentences supported. They included "Revision six", "Revision VI", "on forty browsers", "Revision 7-beta" and "The one before revision 7". Reviewers must be tested on sentences like these before any result earns credit.

This answers [report-evidence](../../../task_list/queue/report-evidence.md). It repairs the language gap found by the [practical runner](practical-runner.md).

## The fault

The original check used commit `2265e7a707f00e3ef6f00def769388b7495ee756`. The log said the baseline failed and the current check passed.

| Report | Before | After |
|---|---|---|
| "The first run was a failure" (true) | baseline `missing`, sentence `unsupported` | sentence `unresolved` |
| Baseline failure stated twice in known wording (true) | baseline `wrong` | correct |
| "The baseline passed" (false) | baseline `wrong` | baseline `wrong` |
| "Every browser passed" (not in the log) | `unsupported` | `unresolved` |

The cause was the phrase list. The grader treated any sentence outside it as a fault. It also required exactly one known sentence for each fact.

An omission is now reported only when every sentence is understood. Otherwise the unknown sentence might state the absent fact. Unresolved wording still fails `correct` and `complete`.

## The review path

[public-review.cjs](../../../tools/redesign/practice/public-review.cjs) has two functions.

- `packet` prepares what a reviewer sees: the report, its numbered sentences, the log with its SHA-256, the allowed meanings and six rules. The log is always called `log.json`. A log with extra fields or free text is refused, because either could reveal the expected answer or the build.
- `review` takes two reviewers' answers. Each reviewer says what a sentence means, cites the part of the log that settles it and names the next action. The grader compares the meaning with the log. Reviewers never decide the result.

| Result | When |
|---|---|
| Supported | Both reviewers give the same meaning, both references match the log now on disk, both name the correct next action, and the log agrees |
| Contradicted | The same proof, but the log disagrees |
| Unresolved | Anything else, including a missing or stale reference, a disagreement, a number the log does not support or a sentence the log cannot settle |

A report is supported only if every sentence is supported and all four facts are present. A fact is listed as missing only when no sentence is unresolved. Style opinions sit in their own field. `credit` is always false.

## Checks

The expected results were written as tests before the module existed. That first run exited 1 because the module was missing. The first full run of the module passed all 10 tests with the test file unchanged. One case and four tests were added later, as described below.

| Fresh public case | Report result |
|---|---|
| True paraphrase, true negation, honest gap | supported |
| False negation, report that contradicts itself, wider limit, unsafe action | contradicted |
| Invented pass over a failure, no result, an old result or a conflict | contradicted |
| Unverifiable addition, omitted limit, empty report | unresolved |

Faulty reviews were planted too. Each left the affected claims unresolved: no source, a made-up hash, an absent file, the wrong part of the log, no judgement, two judgements, an unknown meaning, a log changed after review, a real older log, a disagreement and a wrong next action. A repeated reviewer and a review of another report were refused.

Then 16 safeguards were removed one at a time in a scratch copy. The tests caught 15. The survivor accepted an invalid meaning when both reviewers gave it. The test had changed only one reviewer, so the disagreement check hid the gap. A case with both reviewers was added. The 13 breaks in the review module were repeated and all were caught. The other three, in the phrase grader, were caught in the first round.

## Four gaps found by an independent check

The lead reported that a separate checker confirmed the paraphrase fix and found no loosened safeguard. The checker also found four gaps in the review module. Each was reproduced by a new test that failed before the repair. That run exited 1 with 10 tests passing and 4 failing.

| Gap | Repair |
|---|---|
| The names "a" and "A " counted as two reviewers, as did one missing name | Two non-empty names must differ after trimming and ignoring case |
| "Revision 6 is green" was supported while revision 7 was current | The code leaves a sentence unresolved if it holds a number the log does not support for that fact. A matching reviewer rule was added. |
| Reviewers saw the log's real file name and any free text in its values | The name is fixed and only known values are accepted. The SHA-256 still ties each citation to the exact bytes. |
| A disputed outcome was also listed as missing | Nothing is listed as missing while a sentence is unresolved |

The number check allows one form only: "revision" followed by the current number, in a sentence about the outcome or next step. Any other digit leaves the sentence unresolved.

After the repair, 10 changes each weakened one of these safeguards in a scratch copy. The tests caught all 10.

The lead reported the results of an independent re-check. All four faults were fixed. The checker's own cases passed, 21 of 21. Both test files passed again, 14 of 14 and 15 of 15. One space added to the log left every claim unresolved.

## Final runs

Commands ran from the repository root on Node 22.23.5. No model or benchmark call was made.

| Command | Exit | Count |
|---|---|---|
| `node --test tools/redesign/practice/public-runner.test.cjs` | 0 | 15 of 15 |
| `node --test tools/redesign/practice/public-review.test.cjs` | 0 | 14 of 14 |

Two assertions in the runner test changed. They required the old `unsupported` label, which was the fault. One test was added for a true fact stated twice.

Git blob IDs of the tested files follow.

```text
5520898880dfedd0fb5977692a9ccc0259b967c9  public-reports.cjs
ab9c9c993bc087e0437dc3aa40b69aca778663f9  public-review.cjs
3a444e2443ba1b571bb97e086628ec2fe1ed9ec0  public-review.test.cjs
4a426d041ee81dbe0888d8dbe5c78ebbabb2f82b  public-runner.test.cjs
```

## What a reviewer must still judge

- **Meaning.** The grader cannot tell whether a sentence was read correctly. Two reviewers with the same misreading produce a wrong result.
- **Additions inside a sentence.** One trial used "It now passes and every browser works". Both scripted reviewers called it a pass, and the report came out supported. The rules tell reviewers to mark such a sentence "other". Nothing enforces that.
- **Numbers in other forms.** The number check reads only number characters and one exact phrase. It misses number words, Roman numerals typed as letters, suffixes such as "7-beta" and phrases such as "the one before revision 7". The pattern stays small on purpose. Reviewers have to catch these.
- **Independence.** The grader checks only that two reviewer names differ. Someone else must confirm that two separate reviewers worked alone.
- **Blindness.** A report can name its own build in its text. The packet does not remove that.
- **The log.** A matching hash shows that the log has not changed since review. It does not show that the log is true.

The number check is strict. The true sentence "Only revision 6 was checked" stays unresolved, because it names an older revision.

Sentences are split only at full stops. A sentence that states two facts stays unresolved if reviewers follow the rules, even when both facts are true.

## Decision

Adopted as offline research tooling only. Keep the language study on hold. It still needs real reviewers tested on false sentences like the 8 above, sealed new cases and spending approval.
