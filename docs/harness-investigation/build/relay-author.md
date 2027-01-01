# Writing six-day projects and proving their hidden tests · relay-author

**The prover works on a small example. No real relay project has been written yet.** It accepts the example and refuses 49 faulty versions of it, each by name. It also runs in the test container. No model ran for this step.

**Limit.** The prover cannot tell whether a message has one honest reading. Only the session that gets all six messages at once can show that.

A relay project is work spread over six days, with one message a day. The [design](relay.md) says why. The form is in [RELAY.md](../../../tools/discern/author/RELAY.md), and the [example](../../../tools/discern/jobs/relay-sample/index.js) has 8 pieces instead of 18. The writer's brief is private: `private/real-use/relay-brief.md`.

## Commands

Run them from the main copy. Each needs the owner's yes, except `prove`, which uses no model. Add `--dry` first.

```sh
node tools/discern/author.cjs relay <a,b,c> --campaign relay-write-1 --cap 70 --budget relay-1 --width 2
node tools/discern/author.cjs prove <a,b,c>
node tools/discern/author.cjs repair <a,b> --from <folder for a>,<folder for b> --campaign relay-repair-1 --cap 70 --budget relay-1 --width 2
```

- Writing stops at 30 million tokens or 120 minutes for each project. Only Sonnet may write.
- A start reserves the whole 30.25 million. So a cap of 70 lets two start, and the third starts when one of them ends.
- Every campaign on the budget `relay-1` must name the same cap.
- `--from` names one folder for each project, in the same order. It is the row's folder in `private/discern/campaigns/`. It needs `marks.json`, `project` and `run.json`. The last marks in the list count. The closing words come from `closing.txt`, or from `run.json` if there is none.
- A proved project goes to `private/real-use/jobs/`. One that is not proved stays in its campaign, under `made/`.
- A name in `relay-subjects.json` is always a relay project. `write`, `solve` and `lengthen` refuse it.

## What the prover checks

First, in seconds and without running the program:

- six days, numbers that run on, two to four pieces a day, and 6 plain, 6 remembered, 3 changed and 3 limit
- 35 to 60 files, 4,000 to 8,000 lines, 10 to 20 commits
- `source`: where the owner said each deciding sentence. It must stand in that day's message. No six words in a row of it may stand on another day, in a project file or in the history.
- for a changed piece also the later sentence, which I added to the form as `then`
- for a remembered piece whether the remark went into code that day, as `built`. Two to four of the six must say yes.
- words that give the purpose away

Then, in some minutes:

- the untouched project fails every piece but a waiting one
- two right answers get everything right, and no check takes over 2 seconds
- work done day by day is right every evening. A changed piece is `first-asked` until the day of the change, and right from then on.
- two wrong answers or more for each piece get the mark they should and spoil nothing else
- each piece that is not plain has an answer of somebody who never saw the earlier message. It must look like finished work, not like missing work.

`--small` leaves out the counts for the example. It then ends with other words than `PROVED`, so a project proved that way is never used.

## Proof

| What | Result |
|---|---|
| The example, and 49 faulty versions of it | the example is proved, and all 49 are refused with the right words |
| The new step and the repair with a scripted writer, and wrong commands | 4 of 4 |
| The older author tests | 15 of 15 |
| `prove.cjs` before and after its common parts moved to `proving.cjs`, on four private projects | the same lines, all four |
| The example in the real container | proved in 22 seconds |
| All tests of the benchmark tools, in one run | 517 of 522 pass, 1 is skipped, 4 fail |
| The three files with those 4, run again alone | 3 of the 4 pass. They depend on time, and the PC was busy. |

**One old test still fails in this checkout, and not because of this change.** "The orders stand under a heading of their own" in `team-readers.test.cjs` looks for a plain line end. Git wrote `shop/answers/first/findings.md` with Windows line ends here. With plain ones the file passes 3 of 3. The main copy has plain ones. The relay example is proved with both.

## What the prover cannot catch

- **A rule that the docs repeat in other words.** It finds copied words only. A remembered piece would then be easy.
- **A riddle**, or a limit that a later request seems to lift.
- Whether `built` is true, and whether the "forgot" answer is what a good person would really do.
- Whether the two right answers are really different. They only may not leave the same files.
- Whether a day is 10 to 25 minutes of work, and whether the whole is hard enough.

## Gaps

- The word "test" is allowed where a project speaks of its own tests: in `test/`, in `package.json`, and on lines such as "run `npm test`". Commit messages may use it too. The owner's messages may not.
- A project that hits its ceiling before it is proved has no step that goes on with it. Somebody has to copy it from `made/` by hand.
- A repair stops at 15 million tokens or 45 minutes, as before. Whether that is enough for 18 pieces is not known.

Changed: `tools/discern/author.cjs`, `tools/discern/author/`, `tools/discern/jobs/relay-sample/`, two test files and the README. Private: `relay-brief.md` and `relay-subjects.json`.
