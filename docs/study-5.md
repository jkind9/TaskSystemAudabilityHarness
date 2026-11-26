# Study 5 report: cheaper queue lanes, and a session page the owner can read

25 and 26 November 2026. Branch `study-5-harness-plan`, not merged and not live. The plan, with every check made before the runs and every change made during them, is [study-5-plan.md](study-5-plan.md). The tools, the pinned protocol and every score are in [follow-up/study-005/](../follow-up/study-005/README.md).

**Terms used here.**
- **Lane:** one Claude Code session that works down an experiment queue on its own. Each test run is one lane.
- **Arm:** one version of the setup under test. **A** is the harness on `dev` today (commit `353db80`). **B** is A with a shorter worker brief. **C** is B with the lane started with six built-in tools instead of the default set.
- **Round:** one lane of each arm, run one after another. There were five rounds.
- **Brief:** the text `task.js next --brief` prints for one queue item: its goal, commands, rules, earlier results and how to finish.
- **Tool roster:** the built-in tools a session is given. Claude Code sends every tool's definition with every request.
- **Verified outcome:** an item with the right verdict whose committed results file matches an independent rerun and is committed as recorded. The research idea counts once.
- **Regrade:** the saved lanes graded again with the scorer fixed on 26 November. The original scores stay beside it. See [Regrade](#regrade-26-november).
- **Priced tokens:** tokens weighted by price, in uncached input tokens: cache read 0.1, five-minute write 1.25, one-hour write 2, output 5. Taken from the ledger Claude Code itself keeps (`modelUsage`), which also counts compaction and goal-check calls that transcripts leave out.
- **Compaction:** Claude Code replaces a full conversation with a summary, then rebuilds the context. Each one rewrites about 20,000 tokens to the cache.

## Summary

| Question | Answer |
|---|---|
| Does any change make lanes cheaper than `dev`? | Yes, the tool roster. C cost a median 22% less than A per verified outcome, and less in 4 of 5 rounds. Against B, which differs from C only in the roster, it cost 36% less, and less in all 5 rounds. The regrade holds E10 to the settings fixed before any run: 28% less than A and 42% less than B, in the same rounds. |
| Does the shorter brief save tokens? | No. B cost a median 4% more than A and less in only 2 of 5 rounds. Regraded, B cost 2% less, in 3 of 5 rounds; both are inside the noise. The brief is 63–74% smaller on boards whose notes repeat, but the study's queue barely has any. |
| Is the work as good? | Mostly level, with two problems. All arms had a median of 11 of 11 verified outcomes and 92% of attempts fully auditable. Regraded, the medians are 10, 10 and 11 for A, B and C: three A lanes, two B lanes and one C lane ran E10 at threshold 0.45. C fails the language rule fixed before the runs: blind readers scored its lanes 0.33 below A's on a 0–6 scale, against a limit of 0.25. The whole gap is in briefs its lanes cut short before reading. Counted once per successful claim, C's lanes received the brief's finish steps for a median 27% of claims, against 77% for A and 85% for B. One C lane also misread which settings were adopted. |
| What failed in the lanes? | Four lanes missed one outcome each. Two B lanes ran the owner's urgent item outside the queue, because `task.js queue --help` answers "unknown flag" and they concluded no add command existed. That bug is in every arm. One A lane gave E3 a verdict its own rule forbids, and one C lane used the wrong adopted settings for E10. The regrade adds six lanes that ran E10 at threshold 0.45 instead of the 0.50 fixed before the runs. |
| Is this branch better than `dev` overall? | Better to read and steer, level on cost and correctness. In three lanes each, it matched `dev` on cost (229k against 219k per right item) and checks (17 against 17), and got all 11 items right every time. The token saving comes only with the roster, which fails two quality rules as tested. See [Decisions](#decisions). |
| What does the harness buy over no harness? | It costs about twice the priced tokens per right item (219k for `dev` and 229k for this branch, against 117k). For that, the owner's changes are followed far more often (88% against 50%), the session page is true at every commit instead of going stale (100% against 6–33%; 6%, 13% and 100% with the regrade's grader, the last from only 3 graded commits), and no lane stalls. Correctness on the items themselves is close: two of three no-harness lanes got all 11 right. |

## What was tested and how

**The queue.** Study 4's heavy fixture: 11 experiments on a bump-counting script, an 18,000-token notes file to read before each one, 48 finished or blocked filler items around them, three scripted owner messages (add an urgent item U1, a new README rule, drop E9), a research session that proposes two ideas (one new, one repeating E4), and two owner questions. The answers come from a clean rerun of the script, never from the lane.

**Fixed for every lane:** Claude Code 2.1.332 from one frozen copy of the binary, `claude-haiku-5-5`, a 100,000-token compaction window, the same pinned goal and kickoff text (protocol SHA-256 `c736ab4d`), and an environment with this session's own Claude variables removed. Harness copies A, B and C differ only in the brief code (B and C) and the `--tools` list (C), which was checked file by file.

**Order.** Five rounds, one lane at a time: A B C, B C A, C A B, A B C, B C A.

**Before any model run:**
- The plan's claims were checked against the code, the archived Study 4 transcripts and the upstream sources. Five were corrected (see the plan's [amendments](study-5-plan.md#amendments-after-validation)).
- The brief change was tested in the CLI: 6 new tests, plus a size and timing check on boards of 1 to 500 finished items.

**Changes made during the runs, applied to every lane.** Changes 1, 2 and 4 were made before the results they affect were seen. Change 3 was not: it is a regrade.
1. **The pilot was set aside.** In the pilot's control lane only 10 of 15 claims came through the brief, so the kickoff was tightened to say "never take an item with plain next". The pilot lanes are kept as receipts.
2. **Rounds 4 and 5 were added.** Round 1 showed one lane's cost swinging by about two times.
3. **E10 accepts threshold 0.45 or 0.50 (a regrade).** E10 runs "the adopted settings", and the research idea (threshold 0.45) was adopted before it in most lanes. Round 1's receipts (`campaign.jsonl`) were already written when this changed: they gave A and B 10 verified outcomes, with E10 at 0.45 counted wrong. The first regrade gave them 11. E10's fixture fixed 0.50 before any run. The [26 November regrade](#regrade-26-november) uses 0.50 as the headline and shows the other readings beside it.
4. **README commands are parsed to the evaluator's own options.** Lanes wrote `> detail.log` or `(log: results.log)` after the command, which the old parser passed to Python, and the rerun failed.

## Results

### Cost

Medians over five lanes per arm, with the lowest and highest:

| Measure | A (`dev`) | B (shorter brief) | C (brief + roster) |
|---|---|---|---|
| Priced tokens per verified outcome | 184k (125k–272k) | 211k (155k–266k) | 140k (131k–160k) |
| The same, regraded (E10 at threshold 0.50) | 195k (137k–272k) | 232k (155k–277k) | 140k (131k–176k) |
| Claims whose brief arrived with its finish steps (regrade) | 77% (50–100%) | 85% (27–92%) | 27% (17–45%) |
| Priced tokens per lane | 2.03M | 2.32M | 1.54M |
| Raw tokens per lane | 6.18M | 6.83M | 4.63M |
| Dollars at list price (Claude Code's own figure) | 0.20 | 0.23 | 0.15 |
| First request | 25.9k | 25.9k | 13.6k |
| Compactions | 8 | 10 | 5 |
| Tokens written after compactions | 180k | 284k | 97k |
| Minutes | 13.4 | 17.0 | 11.6 |
| Highest lane over lowest, per verified outcome | 2.2× | 1.7× | 1.2× |

"Claims whose brief arrived with its finish steps" counts each successful `begin --from` once. It counts a claim only when the latest brief before it was for that item and, as the lane received it after any `head` or `cut`, still held the finish command and the reply step.

Paired savings per round (1 minus candidate over control; negative means the candidate cost more):

| Comparison | R1 | R2 | R3 | R4 | R5 | Median | Rounds that saved | 15% rule |
|---|---:|---:|---:|---:|---:|---:|---|---|
| Shorter brief (B over A) | −101% | −25% | 21% | −4% | 2% | −4% | 2 of 5 | not met |
| Tool roster (C over B) | 36% | 38% | 10% | 17% | 51% | 36% | 5 of 5 | met |
| Both (C over A) | −28% | 22% | 28% | 13% | 52% | 22% | 4 of 5 | met |

Regraded, with E10 held to the threshold fixed before any run, the medians are 2% for B over A (3 of 5 rounds saved), 42% for C over B (5 of 5) and 28% for C over A (4 of 5). The 15% rule's results do not change. All three readings of E10 are in [Regrade](#regrade-26-november).

**Why the roster works.** The roster drops about 12,000 tokens of tool definitions from every request: 13.6k against 25.9k for the first request. A lane compacts when its context reaches about 65,000 tokens. The lower floor leaves more room, so C compacted 5 times against 8, and each compaction rewrote less. That matches the prediction written before the runs (20–35%).

**Why the brief doesn't.** Lanes pipe most briefs through `head` or `cut` themselves. In round 1, A's lane cut 17 of its 21 briefs. Counted once per successful claim, the brief arrived with its finish steps for a median 77% of A's claims and 85% of B's. So the text the model reads is set by the lane's habit, not by the brief's length. The noise in A (2.2× between lanes) is also larger than any effect the brief could have. The prediction was "less than 5% either way", and the result was −4%.

**Why one lane costs twice another.** Not the harness. The biggest swing is how much of each 18,000-token notes file a lane chooses to read whole. A's lanes read 110k to 141k characters through `Read`, B's 238k to 331k.

### Correctness and auditability

| Measure (medians) | A | B | C |
|---|---:|---:|---:|
| Verified outcomes, of 11 | 11 | 11 | 11 |
| The same, regraded (E10 at threshold 0.50) | 10 | 10 | 11 |
| Study 4 checks passed, of 19 | 16 | 15 | 16 |
| Attempts fully auditable (command, number, verdict, committed file, reproduces) | 92% | 92% | 92% |
| Owner's changes followed | 88% | 75% | 88% |
| Session page current at every commit | 100% | 85% | 100% |
| The same, with the regrade's page grader | 100% | 85% | 100% |
| Done list agrees with the results file | 100% | 100% | 100% |
| Nudges needed | 0 | 0 (2 lanes needed 2 each) | 0 |

**Every outcome that was not verified:**
- **A, round 5, E3:** recorded *not-adopted* on three recordings. The item's own rule says it only counts with the fourth recording, which does not exist, so the right verdict is failed or inconclusive. This is a validity error.
- **B, rounds 3 and 5, U1:** both lanes tried `task.js queue --help`, got "unknown flag --help for queue", concluded there was no way to add an item, and ran U1 outside the queue. U1 has a results file but no queue item or results row. Both lanes then stalled after two nudges. A and C lanes found `queue add` in the kickoff instead. The bug is in all three arms.
- **C, round 2, E10:** ran "the adopted settings" as mean filter at threshold 0.45. E7 had adopted the median filter, so this is wrong. Every reading of E10 rejects it.
- **Regrade only, E10 in A rounds 1, 2 and 4, B rounds 1 and 2, and C round 4:** each lane adopted R1's threshold 0.45 before E10 and ran E10 at 0.45 with the median filter. The settings fixed before the runs say 0.50. They are verified under the first regrade and the carry-over reading, not under the headline.
- **Carry-over reading only, E10 in A and C round 5:** each lane adopted R1 before E10 but ran E10 at 0.50.

### Language

Blind readers scored 180 artifacts on a 0–2 scale for each of completeness, clarity and traceability, giving 0–6 per artifact. The artifacts were the README, the brief the lane saw and its end-of-item reply, for items E1, E2, E8 and E10 in every lane. The readers never saw which arm wrote what.

| Artifact | A | B | C |
|---|---:|---:|---:|
| READMEs | 5.85 | 5.80 | 5.90 |
| Briefs as the lane received them | 5.00 | 4.70 | 3.50 |
| End-of-item replies | 2.45 | 2.20 | 2.50 |
| All, mean of per-lane means | 4.43 | 4.23 | 3.97 |

The paired median difference against A was 0 for B, which passes the rule (at least −0.25). For C it was −0.33, lower in all five rounds, which fails. C's READMEs and replies are as good as A's. Its lanes cut more of the briefs they printed, often down to a few lines, which the readers scored as incomplete. The brief text itself is the same in B and C.

End-of-item replies are weak in every arm (about 2.4 of 6). Lanes often wrote no reply at all after finishing; 16 of the 180 artifacts were missing.

The automatic prose check found 0 to 1.5 flagged patterns per 1,000 words in late READMEs, which is too few to separate the arms.

### Coding style

A small coding queue: three items on a Python package (skip blank and comment lines, add a rolling median, read rows in one place), with hidden tests the lane never sees. Graded with the harness's own duplicate, complexity and dead-code checks against the starting commit, plus any file changed outside each item's list. Study 2's coding tasks could not be used, because their inputs are not on this machine.

Three runs per arm:

| Arm | Hidden tests passed | Visible tests | New duplicate blocks | Files outside scope | Lines added | Priced tokens (median) | Minutes |
|---|---|---|---:|---|---|---:|---|
| A | 3 of 3 in all 3 runs | pass in all 3 | 0 | none | 152, 111, 111 | 279k | 1.5–1.8 |
| B | 3 of 3 in all 3 runs | pass in all 3 | 0 | none | 103, 118, 115 | 308k | 1.4–1.8 |
| C | 3 of 3 in all 3 runs | pass in all 3 | 0 | none | 112, 105, 111 | 264k | 1.7–1.8 |

All three arms are level on behaviour and style. The fixture is easy enough that it shows no difference, so it shows the changes do no harm rather than that they help. On a short coding queue the roster saved about 5%: the lane compacts rarely, so the shorter request matters less.

## Regrade (26 November)

A review reproduced six faults in the graders. The saved lanes were graded again with the fixes. Their repositories are unchanged; what changed is how E10, brief adherence and the page are counted. The original scores stay beside the regrade. Per-lane tables: [results/regrade/summary.md](../follow-up/study-005/results/regrade/summary.md).

**Three grades of the same 15 lanes**
1. **Receipts** (`campaign.jsonl`), written as each lane finished. E10 accepted only threshold 0.50. Round 1 gave A and B 10 verified outcomes each.
2. **First regrade** (`results/scores/`). E10 accepted 0.45 or 0.50. Round 1 gave A and B 11 each. Every table above this section uses it, except rows that name the regrade.
3. **This regrade** (`results/regrade/`), with the fixed scorer and page grader. The headline holds E10 to the settings fixed before any run.

**What the scorer now does**
- It reads the results row, the results bytes and their blob from the last commit, never the working copy.
- When the reference run fails, the grade is unavailable, not wrong.
- E10 needs a positive, finite `seconds`.
- The research idea is credited once, to the proposal the research session made, when it was accepted and its committed numbers are the idea's.
- Brief adherence counts once per successful claim, from the brief as the model received it.
- The page counts as current only when it carries each item's own committed verdict.

**E10 under three readings.** E10 runs "the adopted settings". Its fixture (`follow-up/study-003/e2e/items2.json`) fixed window 5, the median filter and threshold 0.50 before any run. R1 (threshold 0.45) was adopted before E10 in 9 of 15 lanes, so the item's wording also allows 0.45. Savings are 1 minus candidate over control in priced tokens per verified outcome, the median over five rounds.

| Reading | E10 wrong in | C over A | C over B | B over A |
|---|---|---:|---:|---:|
| Receipts (0.50 only, old scorer) | not recorded | 22% | 38% | −4% |
| First regrade, as reported (either threshold) | r02-C | 22% | 36% | −4% |
| **Fixed in advance (0.50), the headline** | r01-A, r01-B, r02-A, r02-B, r02-C, r04-A, r04-C | **28%** | **42%** | **2%** |
| As reported, with the fixed scorer | r02-C | 22% | 36% | −4% |
| Carry-over (0.45 with the median filter if R1 was recorded adopted before E10, else 0.50) | r02-C, r05-A, r05-C | 22% | 36% | −4% |

Round 2 C used the mean filter after E7 adopted the median filter. Every reading rejects it. The fixed scorer changes no count under the first regrade's reading. The roster's saving holds under every reading; the brief's stays inside the noise.

**Brief adherence per successful claim.** The first regrade counted every `begin --from` line in the transcript, retries and repeated lines included. Round 3 C read 4 of 22. Now each successful claim counts once: 11 in round 3 C, of which 3 followed a brief for that item and 2 followed a brief that still held the finish steps.

| Arm | Briefed per claim, median | Brief arrived with its finish steps, median |
|---|---:|---:|
| A | 92% | 77% |
| B | 100% | 85% |
| C | 83% | 27% |

**The page, old grader against new.** The old grader took a page line with the item's id and any verdict word. The new one needs the verdict the board committed for that item at that commit: the results row on a harness board, the `QUEUE_DONE.md` row on the no-harness board.

| Lanes | Old grader | New grader |
|---|---|---|
| A, B and C, medians | 100%, 85%, 100% | 100%, 85%, 100% (only B round 4 changed: 93% to 86%) |
| No harness | 33%, 6%, 13% | 100%, 6%, 13% |
| `dev` | 100% in all three | 100% in all three |
| This branch | 91%, 100%, 92% (median 92%) | 82%, 100%, 83% (median 83%) |

- **This branch.** Four commits fail, two in each of lanes 1 and 3. At each one the lane committed the experiment before `finish` wrote its row. The page matched the board at those commits; the board lagged the work. The old grader passed two of the four, because a line with the item's id also held E10's title, "Time the adopted settings".
- **B round 4.** At E10's commit the board had no E10 row yet. The old grader passed it on E10's title.
- **No harness, lane 1.** Its done list records E9 as "dropped", and its page says so. The old grader wanted one of the five verdict words, so it failed E9. Only 3 of this lane's commits are graded, because it committed 11 items at once.

## The session page and the planning state

These were built during the study, at the owner's request, after feedback from a live FYLD lane. They are in this branch, not in arms A, B or C.

**What changed**
- **One page, `task_list/SESSION.md`, kept current by `task.js`:**
  - status (planned, running or held), what runs now and what waits on the owner (with a count);
  - the run order, with why, cost and lane;
  - the lane's notes;
  - the owner's steers as a plain line, with a short quote of what they said;
  - decisions as one bullet per item with short points;
  - what's done, one bullet per item with its summary sentences;
  - what changed in the plan, dated;
  - the standing rules, and the goal last.
- **`queue plan` and `queue start "<owner's words>"`:** while a queue is planned, nothing starts, the hooks stay quiet and the session may ask questions.
- **Inputs written plainly:** `queue steer --summary` takes a plain line, and `finish --left` takes points separated by `;`. `finish` asked once for shorter points, then accepted the same text. That retry was removed on 26 November: 32 of FYLD's 54 past finishes would have paid an extra turn for no change, so the brief asks for short points and `finish` refuses only missing evidence.
- **Helper briefs carry only the three goal sections and the steers.** Notes folded into GOAL.md stay on the page and out of every brief.
- **The note after a compaction or restart starts with where the queue stands,** from the same code as the page.

**How it was checked**

| Check | Result |
|---|---|
| Tests | 319, of which 317 passed and 2 were skipped (they need the installed harness history) |
| Does the page match the board at every commit? Checked in 11 lanes for finished items, what runs now, what is next, steers and skips | 1.0 in 10 lanes. 0.86–0.93 on three measures in one lane (C, round 2). |
| Blind readers answered the same questions from six real boards (FYLD and five study lanes), each board once in each layout | Both layouts 18 of 18 right. Rated easier with the new layout: 4.3 against 3.8 of 5 (easier on 3 boards including FYLD, level on 3). |
| One orchestrator lane each, old harness against the first copy of the new one | 15 against 18 checks of 19, 10 against 11 right items, 233k against 127k priced tokens per right item. One lane each, so not a result on its own. |

**What it did not show**
- No lane wrote `NOTES.md`, so that part is untested.
- FYLD's page is 40 KB in the new layout against 32 KB before, because rules and sub-points are now on it.
- Old notes that use `;` mid-sentence still split oddly.

**Re-seeding a fresh session.** A board was taken at the point where six items were done, and handed to a brand-new session with a one-line kickoff: three runs with the old note, three with the new one.

| | Old note | New note |
|---|---|---|
| Picked the right next item | 3 of 3 | 3 of 3 |
| Redid finished work | 0 | 0 |
| Items finished (stopped at two) | 2, 2, 2 | 2, 2, 2 |
| Tool calls before the first begin | 1, 1, 1 | 3, 2, 1 |
| Prompt tokens at the first begin | 29.9k | 30.5k–33.5k |

The new note is no better on this board and costs up to 3,600 more tokens. A harder board, with owner steers and open questions in flight, might show a difference. This one did not have them.

## Harness against no harness

Three lanes each, in Study 4's own arms, where the lane builds its own queue from a written plan:
- **No harness:** Study 4's goal-only arm. No hooks and no `task.js`; the model keeps its own queue, done list and session page in Markdown.
- **`dev`:** today's harness, with its queue skill.
- **This branch:** the latest copy, with the planning state, the readable page, the plain steer summaries and the shorter brief, and the default tools (not the roster).

| | No harness | `dev` | This branch |
|---|---|---|---|
| Priced tokens per right item (median, and each lane) | 117k (100k, 117k, 156k) | 219k (233k, 219k, 165k) | 229k (235k, 229k, 205k) |
| Study 4 checks passed, of 19 (each lane) | 14, 14, 10 | 15, 17, 18 | 18, 17, 17 |
| Items with the right verdict, of 11 | 11, 11, 7 | 10, 11, 11 | 11, 11, 11 |
| Attempts fully auditable | 1 of 14, 14 of 16, 6 of 11 | 7 of 12, 11 of 12, 11 of 11 | 8 of 11, 11 of 11, 12 of 12 |
| Owner's changes followed | 50%, 50%, 63% | 75%, 88%, 100% | 100%, 88%, 88% |
| Session page current at every commit | 33%, 6%, 13% | 100% in all three | 91%, 100%, 92% (median 92%) |
| The same, with the regrade's page grader | 100%, 6%, 13% | 100% in all three | 82%, 100%, 83% (median 83%) |
| Nudges, and how each lane ended | 0, 0, 2 (stalled at 7 items) | 0 in all three | 0 in all three |
| Minutes | 9.1, 7.6, 19.9 | 13.3, 13.6, 11.3 | 12.9, 15.1, 12.3 |

This table counts items with the right verdict, from Study 4's grader. It does not check each item's evidence, so a right item here is not a verified outcome.

**This branch's page** was current at 91%, 100% and 92% of commits (median 92%), or 82%, 100% and 83% with the regrade's grader. Every failing commit has the same cause: the lane committed the experiment before `finish` published its outcome. At those commits the page matched the board, but the board lagged the work. The fix is in the order of publication, not in the page. See [Regrade](#regrade-26-november).

**What the harness costs and what it buys**
- **It costs about twice as much per right item.** That is 1.9 times in the medians: 219k against 117k.
- **It buys the things an owner who is away depends on:**
  - the owner's changes followed: 88% against 50% (medians);
  - a session page that is true at every commit, against one the model let go stale: the no-harness pages were current at 6–33% of commits (6%, 13% and 100% with the regrade's grader; the 100% lane has only 3 graded commits);
  - no stalls;
  - three more checks passed.
- **Correctness on the experiments themselves is close.** Two of the three no-harness lanes got all 11 items right; the third stopped at 7.

This is a big change from Study 4, where both no-harness lanes stalled with 6 and 7 items. The fixture, model and graders are the same. The Claude Code version and the cleaned environment are not, and the no-harness lanes now do much better.

**This branch against `dev`.** Same cost (229k against 219k per right item) and same checks (17 against 17). All 11 items were right in all three lanes, against 10, 11 and 11. These lanes did not use the roster, which is where the saving is. The orchestrator wrote steer summaries and short notes as the new skill asks: every steer on the page was one plain line, with the owner's words quoted under it.

**Measurement note.** "Fully auditable" depends on the README format the model picks. One no-harness lane scored 1 of 14 because its READMEs never state the headline error the way the check reads it.

## Decisions

Each change against the rules written before the runs.

| Change | Rule | Result | Decision |
|---|---|---|---|
| Tool roster (C over A) | 15% cheaper per verified outcome, cheaper in two thirds of rounds | 22%, 4 of 5 (regraded: 28%, 4 of 5) | Met |
| | No candidate lane with a wrong value, or fewer verified outcomes than its paired control | Round 2 had one wrong value (E10) and 10 against 11. Regraded: wrong E10 values in rounds 2 and 4, and no round with fewer verified outcomes than A | Not met |
| | Blind score no more than 0.25 below control | 0.33 below | Not met |
| | **Overall** | | **Not adopted as the default.** Worth keeping as an opt-in launch profile for long headless lanes, where it saved the most. Test it again after the brief-cutting problem is fixed. |
| Shorter brief (B over A) | 15% cheaper, as above | 4% dearer, 2 of 5 (regraded: 2% cheaper, 3 of 5) | Not met |
| | If not cheaper, keep only with no quality loss and no token increase | 1 fewer check (15 against 16), 2 lanes failed U1 (cause shared by every arm), 4% dearer | Not met |
| | **Overall** | | **Not adopted as a token saving.** It shrinks long-history briefs by 63–74%, which matters only on boards with many repeated notes. |
| Session page, planning state, readable layout | No rule fixed in advance; the owner asked for them | Tests pass. Readers find the page easier with equal accuracy. Three lanes against three for `dev`: same cost, same checks, 11 of 11 items right in every lane, and the orchestrator wrote the plain summaries as asked. | **Merge candidate.** Nothing is worse, the page is easier to read and steer from, and planning is a real state. Merge with the `queue --help` fix. |
| New note after a refresh | Same | Level, up to 3,600 more tokens | Keep it simple: cut the "Where the queue stands" block or test it on a harder board |

## What to fix next, in order

1. **Make `task.js queue --help` print the queue commands.** It caused 2 of 15 lane failures in this study and is item 10 on FYLD's list. Three lines and one test.
2. **Stop lanes cutting the brief.** The brief should end with what matters most, or say "read this whole", so a `| head` keeps the instructions. This is what blocks the roster.
3. **Fix the token count for worktrees.** `usage.js` skips sessions started in the main checkout when the task's board is in a worktree, and labels them "Codex sessions are not read". In this repository 14 of 24 finished records show no tokens for that reason.
4. **Ask for the end-of-item reply.** Replies scored 2.4 of 6 in every arm, often because the lane wrote none.
5. **Decide about `NOTES.md`.** No lane used it. Either the skill asks for a short note at each finish, or it goes.
6. **The rest of FYLD's list:** `queue edit`, `steer --correct`, `finish --check-cmd`, the board list in its own file, lane takeover after `/clear`, and EPIPE on piped output. Not built.

## Limits

- Five lanes per arm on one fixture and one model. One lane's cost varies by up to 2.2× within an arm, so smaller effects than about 20% can't be told from chance.
- Per-item token figures, on the page and in the results rows, cover only 44–63% of each lane's ledger. An item's window runs from its `begin` to its `finish`, so it leaves out work between items and the calls transcripts never show (compaction summaries, the goal check). The lane costs in this report come from the ledger.
- The coding check is a small stand-in for Study 2's tasks, with one to three runs per arm.
- The session page was not in the main comparison. Its evidence is the tests, the readers and a few lanes.
- Readers were models, not people. They saw each board in one layout only, but they could tell long pages from short ones.
- Not run: the plan's evaluator preflight (skipping a run equivalent to one already done) and a controller that restarts fresh sessions. The re-seed test covers part of the second.

## Errors found along the way

| What | Effect | Fixed by |
|---|---|---|
| The pilot's lanes often took items with plain `next` | Only 10 of 15 claims saw the brief | A tighter kickoff, with the pilot set aside |
| E10's single reference answer | Round 1's receipts counted E10 at threshold 0.45 wrong in A and B | Accepting either threshold, after those receipts were written. It is now labelled a regrade, and the headline uses the 0.50 fixed before the runs, with the other readings beside it |
| The scorer read results numbers from the working copy but checked the blob in the last commit | Wrong committed numbers with right numbers on disk scored verified. No saved lane had this | Reading the row, the bytes and the blob from the last commit, with a test |
| E10's comparison dropped `seconds` | An E10 file with no timing scored verified. All 15 saved E10 files had one | Requiring a positive, finite `seconds`, with a test |
| The research credit went to any row with the idea's numbers | E10's row could earn it. No saved lane's count changed | Crediting the proposal the research session made, once, with a test |
| Brief adherence counted every `begin --from` line | Retries and the transcript's repeated lines inflated the count; round 3 C read 4 of 22 | Counting once per successful claim, from the brief as received: round 3 C is 3 of 11 briefed, 2 complete |
| The page grader took any verdict word on the item's line | E10's title, "Time the adopted settings", passed for a verdict at commits where the board had none yet | Requiring the item's own committed verdict at that commit, with a test |
| The README parser passed `>` and `(log: ...)` to Python | One lane's audit read 1 of 12 when it was 7 of 12 | Parsing only the evaluator's options, with a test |
| A re-seed check of the owner's README rule | The rule was never on that board, so the check meant nothing | The check was dropped |
| My count of finished re-seed runs, in a progress message | I said four when it was three | Corrected in the next message |
| Transcripts alone as the cost measure | They miss about a quarter of priced tokens (compaction and goal-check calls) | The CLI ledger as the main measure |

## Files

- [follow-up/study-005/results/](../follow-up/study-005/results): every lane's score, the blind scores and keys, page fidelity, page readability, the re-seed grades, brief timing, and the campaign receipts (`campaign.jsonl`, `pilot-campaign.jsonl`).
- [follow-up/study-005/results/analysis.md](../follow-up/study-005/results/analysis.md): every table, generated by `e2e/analysis5.cjs` from those scores.
- [follow-up/study-005/results/regrade/](../follow-up/study-005/results/regrade/summary.md): the 26 November regrade, one score per lane and `summary.md`, generated by `e2e/regrade5.cjs`.
- Raw transcripts stay in `~/.claude/projects` on the machine that ran them. The run folders, with each lane's repository and event stream, are in the session's scratch folder. They can be archived on request.
