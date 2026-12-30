# Did the shorter instructions keep their meaning · rules-meaning

**Mostly, but not fully. The wording is now repaired in candidate.** Of 75 rules in dev's standing text, 7 lost something. Five of those could cause real trouble. Four wording changes restored them.

One added rule and one refusal message also went too far. The message is the most serious fault here. It can lead a worker to take over a live session's task.

Commit `82ca5f0` on `work/rules-meaning` holds repairs 2 to 6, and one more short sentence about comments. Repair 1 is a code change. Commit `682c532` made it under [exclusive-claims](exclusive-claims.md). Both are in the approved build `239d162`, which candidate merged at `363c7ed`.

**Decision: adopted.** The rule asked for every dev rule to be marked, and each lost condition to be restored or named with a reason. All 75 rules are marked below. `82ca5f0` restores six of the seven lost ones. R34 stays out, with its reason below. `682c532` ends the wrong advice in the claim refusal. `harness/core/AGENTS.md` is the same in `82ca5f0` and `239d162`.

**Limit.** This is one reader's comparison of two texts, plus scripted commands in throwaway folders. It does not test how a model behaves. No model was called.

Compared: dev `90e0bd3` with the smaller build `211bd27`. The text is `harness/core/AGENTS.md` plus what `harness/tools/render.cjs` adds for Claude and Codex. The core text went from 1,003 words to 764. It is 779 after the repairs.

| Mark | Meaning | Rules |
|---|---|---:|
| Kept | Same words, or nearly | 30 |
| Reworded | Shorter, same meaning | 9 |
| Changed on purpose | A commit or report says so | 12 |
| Moved | A tool does it or says it, checked below | 17 |
| Lost | A condition, limit or duty is gone | 7 |

## What was wrong, worst first

| # | Rule | What could go wrong | Harm | Shortest repair |
|---|---|---|---|---|
| 1 | Claim refusal (stretched, in code) | Two different sessions hold the files. The refusal still says "If the user says **that session** has ended, run task.js adopt 00 01". I followed it with one ended and one live session. The live session's task moved too, and its next write was refused. | High | In `conflict()` in `shared-files.js`, print one line for each session: "If the user says session X has ended, run task.js adopt 00." |
| 2 | R17, new files that are not code | Dev says to add any file you did not list. The smaller text covers new code files and existing files only. A new `notes.md` was not listed. Another session could claim it. `finish --commit` left it out. | High | "For **any other** file run `T files add b.py` first." Replaces "an existing". No extra words. |
| 3 | R8 and R22, unfinished work in `--left` | The pattern to copy now says `--left "<limits or none>"`. Unfinished work is not a limit, so a worker can write "none". The next session then sees nothing left. | Medium | `--left "<what is left, limits or none>"`. Three more words. |
| 4 | R51, when to copy a kept file | Dev says to copy "as soon as you know". Without it, a file can be overwritten before it is copied. | Medium | "**As soon as you know,** copy it into". Five more words. |
| 5 | R57, where `kept-data/` goes | It can land in a subfolder, where a later reader will not look. | Low | "use `kept-data/` **at the top folder**". Four more words. |
| 6 | N4, grouping (stretched) | Dev groups `begin` with independent **reads**. The smaller text adds **commands**. A command that writes can then run beside a claim that is refused. "Wait for the claim before editing" is still there, so the two pull against each other. | Low | Delete "and commands". Two fewer words. |

R34 and R49 were also lost. R49 is back in five words, because the owner cares about clutter in code. R34 stays out. It said `finish` does not write project files, which changes nothing a worker should do.

## What was applied

The counts and the long table below describe `211bd27`, before these repairs.

| Repair | New text in `82ca5f0` |
|---|---|
| 2 | "For any other file run `T files add b.py` first." |
| 3 | `--left "<what is left, limits or none>"` |
| 4 | "As soon as you know, copy it into the project's kept-data folder" |
| 5 | "use `kept-data/` at the top folder, add that to the README" |
| 6 | "group independent reads, `begin` included." |
| R49 | "Comments say why, never what. Delete ones that repeat code." |

Only `harness/core/AGENTS.md` changed, by six lines. No test needed changing. The rendered Claude and Codex texts both carry all six lines and none of the old wording. Each is 805 words without machine notes.

**The sentence in repair 2 is true.** I followed it once on the changed build. The write gate did not list a new `notes.md` by itself. After `files add notes.md`, another session's claim on it was refused, and `finish --commit` included it.

| Check on `82ca5f0` | Result | Exit | SHA-256 of its log |
|---|---|---:|---|
| New file, following the new sentence | As above | 0 | `573db0169b9dab6f34a731b07ae9853a1e0dc2097be772bb71f24e08dd4a129a` |
| Four test files that read the instructions, before the commit on the same text | 17 passed, 0 failed, 2 skipped | 0 | `4a1bd2a8816e1ee62bed1304122bc86feebf23ef58ba41f7e42c2919d5392dda` |
| `node tools/redesign/gate/gate.cjs 211bd27 82ca5f0 --repo private/rules-build` | PASS, 13 of 13 behaviours before and after. Text to read 3,526 to 3,543 estimated tokens. | 0 | `3ec072c322149835667f94f359b56bcc80d5b725916d475679c44398573def95` |
| `node tools/redesign/run-harness-tests.cjs private/rules-build`, under the lock | 472 tests: 469 passed, 0 failed, 3 skipped. The runner does not name skips. `211bd27` gave the same counts. | 0 | `6a6f641a259cc46ae2e46b8cf0c4aaf0f5c484c4d4e0bab8b80ed03c75826af9` |

## One change needs a decision before release

Dev refuses growth past 800 lines. The smaller build only warns. That was on purpose. But the [standing rules](../../../task_list/queue/RULES.md) say "Size warnings apply only to the experimental build." If this build replaces dev, that sentence no longer holds. **Open for release:** the owner must agree before the smaller build replaces dev. It does not block the freeze.

## Are the new claim rules described correctly?

Yes in the standing text, apart from repair 1 in the refusal. That was still open in `211bd27`. `682c532` fixes it.

| Rule | Standing text | What the build did |
|---|---|---|
| A second claim is refused | "If `begin` says another session lists your file, ask the user which goes first." Correct. It names only `begin`. | `begin`, `files add` and the write hook all refused. Each said to ask the user first. |
| `--share` | Not mentioned | The refusal explains it, with the condition "If the user agrees that both may edit". The record then said `shared_with: task 00, a.js (owner agreed)`. The tool cannot check that the owner agreed. |
| Take over one task | "only when the user says that session ended". Correct. | Worked. |
| Take over several | Not mentioned. The text shows one id. | Worked for two queue items of one session. It needs `--ended <session> --owner-confirmed`, and the first refusal prints that. |
| Take over two ordinary tasks | Not mentioned | Refused, because a session holds one ordinary task. The refusal in repair 1 still suggests it. The answer then says "Task 00 is open in this session", which is untrue. |

`--ended` is checked for queue items only. An ordinary task moves on the worker's word. That is why repair 1 matters.

I would not add `--share` or several ids to the standing text. The refusal gives them when they are needed.

## Every rule in dev

"Same" means the smaller text uses the same words. Tests marked P are described under Checks.

| Id | Dev | Smaller build | Mark and reason |
|---|---|---|---|
| R1 | "both assistants use this copy" | Same | Kept |
| R2 | "After it changes, run `node tools/render.cjs` there." | Same | Kept |
| R3 | "From the second code file you change in a session, at least one open task in that session must list the file" | "From the second code file you change in a session, an open task must list the file." | Reworded. The write hook still counts only this session's tasks. |
| R4 | "Committing does not reset the count." | None | Moved. `task-gate.js` keeps the list in the Git folder. |
| R5 | "If a write is refused, start a task with `begin` or add the file with `files add` before retrying." | "Its refusals say what to do next." | Moved. The hook's refusal prints the command. |
| R6 | "One record per piece of work" | Same | Kept |
| R7 | "A one-file change needs no record." | "A one-file change needs none." | Kept |
| R8 | `--left "<what is left, or none>"` | `--left "<limits or none>"` | **Lost.** `b7b0d04` changed it for reports. Its [report](retry-reports.md) does not mention unfinished work. |
| R9 | "in `task_list/` at the repository's top folder" | "on the board in `task_list/`" | Moved. `locate.js` picks the top folder. |
| R10 | "`open/` while in progress, `done/` after" | None | Moved. `begin` and `finish` place the file (P1). |
| R11 | "Write the record twice, one command each" | Same | Kept |
| R12 | "Group `begin` with independent reads." | "group independent reads and commands, `begin` included" | Changed on purpose, `bcadb77`, [report](fix-group-turns.md). Goes further than dev, see repair 6. |
| R13 | "Wait for the claim before editing." | Same | Kept |
| R14 | "`begin` writes Goal and Plan. `finish` runs the end-of-task checks and writes Files" | None | Moved. The commands do it (P1). |
| R15 | Checked holds "complexity share, dead code and prose patterns" | None | Changed on purpose. Optional tools now, [report](build-cut-extras.md). |
| R16 | "`--checked` names a check you ran and what it showed" | Same | Kept |
| R17 | "If the work needs a file you did not list, add it to the open record" | "New code files join your one open record by themselves. For an existing file run `T files add b.py` first." | **Lost** for new files that are not code (P2, P3). The code file part changed on purpose, `c9ce861`, [report](fix-new-files.md). |
| R18 | "if the change has nothing to test, write `--checked "no test exists: <why>"`" | "With nothing to test, write `no test exists: <why>`." | Kept |
| R19 | ""Not run" is not a check." | Same | Kept |
| R20 | "do not begin a new one" | "Do not begin a second record for the same work." | Kept |
| R21 | "A separate request the user makes mid-task, such as a chore or a fix to earlier work, is a new piece of work." | "A separate request mid-task is new work." | Reworded. The hook's refusal gives both examples. |
| R22 | "Finish your record first, with what is left in `--left`, then begin one for the request." | "Finish your record first, then begin one for it." | **Lost**: "with what is left in `--left`". Repair 3 covers it. |
| R23 | "Use `begin`, `finish` and `adopt` to keep the record list at the top of `task_list/README.md` current." | None | Moved. The commands rewrite the list (P1). |
| R24 | "A record belongs to the session that began it." | None | Moved. Claims and the hook check the owner (P1). |
| R25 | "A session can hold one ordinary task and a separate record for each queue item" | None | Moved. A second ordinary `begin` was refused (P1). |
| R26 | "With several open records, use `finish --item <item>`... or `finish --task <id>`" | None | Moved. `finish` stops and lists the choices. Read in `lean.js`. |
| R27 | "Use `files add <path> --task <id>` to widen one record's scope." | None | Moved. Same refusal, and `T queue --help`. |
| R28 | "Leave another session's records to that session." | "Leave another session's records alone." | Kept |
| R29 | "If `begin` says another session's open task lists one of your files, ask the user which goes first." | "If `begin` says another session lists your file, ask the user which goes first." | Kept, and now enforced (P1) |
| R30 | "When your part is done and the rest waits on the owner, a run or another session, run `finish` with the rest in `--left`." | "When waiting on the owner, a run or another session after your part is done, finish with the rest in `--left`." | Kept |
| R31 | "Begin a new task when the work resumes." | "Begin a new task when work resumes." | Kept |
| R32 | "Leave a task open only to hand it to a fresh session." | "Leave a task open only for handover." | Reworded |
| R33 | "When the user says the earlier session has ended, the later session takes the task over" | "Take over with `T adopt <id>` only when the user says that session ended." | Kept, with a clearer "only" |
| R34 | "`finish` writes the task record, not project files." | "`T finish` writes the record." | **Lost**: "not project files". Harmless. |
| R35 | "If the user has told you to stop editing, ask once whether you may close the record." | "If asked to stop editing, ask once before closing it." | Reworded |
| R36 | "Do not edit the record by hand." | "Do not edit a record by hand." | Kept |
| R37 | "These four commands are all you need: the other files... describe a larger task system" | None | Changed on purpose. Those guides were removed in `9847b7d`, [report](build-cut-commands.md). |
| R38 | "Use the `experiment-queue` skill for a list to run in order, by priority or while the owner is away." | "Use `T queue --help` for ordered work, priorities or an unattended run." | Changed on purpose, `64b196d`, [report](build-cut-guide.md) |
| R39 | "It decides whether the work needs a queue." | None | Moved. The help says "Use one task for one change. Queue three or more results". |
| R40 | "When the owner asks to see the order and wait, save the queue plan on the board before replying." | "If the owner asks to see the order first, save the plan and pause. Show the queue" | Reworded. "Pause" comes from dev's queue skill. |
| R41 | "Wait for the go-ahead." | "then wait for the go-ahead" | Kept |
| R42 | "Use the board's `SESSION.md` as the working document for a queue." | "Work from the board's `SESSION.md`." | Reworded |
| R43 | "Record a change once with the queue command." | None | Moved. The help says "On changes use --steer "<owner's words>" with add, rank or skip." |
| R44 | "For status run `task.js queue status`. It shows changes since this session's last check." | None | Moved. The help lists it. A second call said nothing had changed (P3). |
| R45 | "Use `--full` for a fresh summary after a restart. Read the named stage or result if more detail is needed." | None | Moved. The start note names `--full`. The hook's note ends with the files to read (P4). |
| R46 | "Read chat logs only when the owner asks about the conversation itself." | Same | Kept |
| R47 | "stop at the first answer that works", four steps, "plus one test for any branch, loop or parser" | Same | Kept |
| R48 | "Use an existing test when it covers that behavior. For a missing case, pick an input and expected outcome from the contract." | "For a missing case, take the input and expected outcome from the contract." | Reworded |
| R49 | "Delete a comment that repeats the code." | None | **Lost.** Harmless. "Never what" covers your own comments. |
| R50 | "Change only what the request needs. Every changed line traces to the request." | "Change only what the request needs." | Reworded. The second sentence repeats the first. |
| R51 | "As soon as you know later code will read one, copy it" | "Copy it" | **Lost**: the timing |
| R52 | "No options, layers or error handling for cases that cannot happen." | Same | Kept |
| R53 | "Match the names and style already in the file." | Same | Kept |
| R54 | "Comments say why, never what." | Same | Kept |
| R55 | "A saved output that later code reads is an input"; point the code at the copy; add the `MANIFEST.md` line with its four parts | Same | Kept |
| R56 | "Never overwrite or delete a file in that folder. Write a new version beside it." | "Never overwrite or delete a file there." | Kept |
| R57 | "use `kept-data/` at the repository's top folder" | "use `kept-data/`" | **Lost**: the place |
| R58 | "The project's README names the folder"; "add that to the README, and say so in Left over" | Same, with "say so in `--left`" | Kept |
| R59 | "Other run outputs are throwaway. Delete them only with the owner's approval." | "Delete other run outputs only with the owner's approval." | Reworded |
| R60 | "Plain words, one idea per sentence, numbers over adjectives." | Same | Kept |
| R61 | "Define any term you made up, the first time you use it." | Same | Kept |
| R62 | "No chat openers, closing summaries or filler phrases" | "No openers, closing summaries or filler." | Kept |
| R63 | "the prose check names them" | None | Changed on purpose. The check is optional now, `b344025`, [report](build-cut-extras.md). |
| R64 | "End every session with four lines" | Same, plus "After a queue, send the report `T next` prints instead." | Changed on purpose, `4506044` |
| R65 | "Changed: <what changed, in plain words>" | "Found: <the main result with its number, or what changed, and whether it can be relied on>" | Changed on purpose, `4506044` |
| R66 | The Checked, Left over and Record lines | Same | Kept |
| R67 | The before and after example | None | Changed on purpose, [report](../overnight-2026-12-23/cand-text.md) |
| R68 | "No code file may grow past 800 lines." | "Growth past 800 lines triggers a warning." | Changed on purpose, `51edecf`, [report](build-warnings.md) |
| R69 | "Put new code in a new module." | "Consider a new module." | Changed on purpose, same commit |
| R70 | "growth over 800 lines blocks closure" | None | Changed on purpose, same commit |
| R71 | "`finish` records copies of 6 or more lines between tests." | None | Moved. `duplicates.cjs` still uses 6. |
| R72 | "A copy involving production code... blocks closure." | None | Moved. `checks/run.cjs` still refuses. |
| R73 | "you get one reminder to finish it or leave it for a later session" | None | Moved. The stop hook reminds, and `dispatch.cjs` limits it to one. |
| R74 | "Use the native agent tool for delegation." | Same | Kept |
| R75 | "Use the available skill loader or read the named SKILL.md directly", and the line on slash commands | None | Changed on purpose. Skills and commands were removed, [report](build-cut-catalogue.md). |

Machine notes are joined the same way in both. Codex sees the task command with a full path in both. In the smaller build that path is its own copy.

## Rules the smaller build adds

None of these is in the owner's words in `STEERS`. The last column says what they rest on.

| Id | Rule | Came from |
|---|---|---|
| N1 | "`T` below is...". "Its refusals say what to do next." | Shortening, `b05f3ad`. Nobody asked for it by name. |
| N2 | `--english` is two to five plain sentences: who, what could go wrong, how it helps, how to check | `c9441eb`, a queue item adopted on a test. It fits the owner's 23 December words on writing style. |
| N3 | "Start `--summary` with the next action, why and what could change it. Give the observed result, including any failed check." | `b7b0d04`, a tested retry. No reading gain was measured. |
| N4 | "Send a script and the command that runs it together" | `bcadb77`, a helper's count of 25 turns in nine sessions. The report says that count was not repeated and that a later run decides whether it stays. |
| N5 | "New code files join your one open record by themselves." | `c9ce861`, from nine refusals seen in a trial |
| N6 | "For one item already on the board, use `T begin --from`... Those two commands are enough: skip the guide and the status commands." | `1c82b25`, a counted test of commands |
| N7 | "Add `--owner-confirmed` to `begin` when the owner says you run that queue." | `1c82b25`. It keeps the owner's say. |
| N8 | "For evidence others can check again, see `T finish --help`." | `b05f3ad`, a pointer to text that moved |

I checked N6, because `begin --from` does not print the owner's standing rules. They still arrive. The hook gave them at the next tool call, and gave a later change too (P4). With hooks off, a worker using only those two commands would not see them.

## Checks

Each probe ran the build's own commands with invented session names in a new folder. Another worker had uncommitted edits in the shared copy during my first runs, so I do not rely on those. The runs below used a clean export of `211bd27`.

| Probe | What it showed | SHA-256 of its log |
|---|---|---|
| P1 | Second ordinary task refused. Second claim refused by `begin` and `files add`. `--share` recorded. README list rewritten. Its write test passed a path Windows could not place, so P2 repeats that part. | `982da10db2afdf07f1a00540c42d8eac21ef57cf21a4350272e378b21230f6e1` |
| P2 | Two ordinary tasks could not be adopted together. Two queue items could. `newcode.js` was listed. `notes.md` was not, another session claimed it, and the commit left it out without saying so. | `5837353ac3febfdae954d35f190ae214b8703ebff6d145bc22c8b51b2109c052` |
| P3 | With no second claim, `finish --commit` still left `notes.md` out, but said so. The write hook refused another session's file. | `3f7d54768a853448cb1a77f9a972a1a3a1b29d2c9a1e16794f884451c2ed669b` |
| P4 | The hook delivered the standing rules after the claim | `d4043b46d8198052a88a7b1df645cac1829ee22596a8e60754af307b5235e19a` |
| P5 | The refusal's own advice moved a live session's task | `e3f179ee6a1ca323f5d0edab1d61fed19d10bd84d3227729b3dfda05db1892f5` |

The probe scripts exited 0. Each ran once, on Windows. The logs and scripts are in `private/redesign-logs/rules-meaning/`.

**Why the build's own test missed these.** `test_rules_kept.js` looks for one short phrase per rule. It finds `T files add` and `MANIFEST.md`, so it passes even when a condition beside them is gone.

**Not checked.** Dev and `211bd27` were not changed. The repaired text was not tried with a model. How often a worker would meet these cases is unknown.

[Request](../../../task_list/queue/rules-meaning.md) · Task 264
