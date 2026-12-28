# Harness findings so far, and how to make it lighter

*Updated 13 October 2026: "The lean harness as built (v2)" records what was built, with before and after examples, and what to improve and test next. Earlier the same day the resized Study 2 ran; lean meets the decision rule set before it ran (see "Resized Study 2: result"). Before that, 12 October 2026, after the Study 2 pilot: all 9 sessions run, graded and blind-reviewed. **Read "The isolation leak" below before using any harness-setup number:** four of the six pilot runs could see this study's own task board, and two of them were seriously affected. This file is the source of truth for findings and the proposed harness, and an owner-approved exception to the README-only documentation rule.*

## Current dev release (27 November 2026)

`dev` runs the harness code at `5ac2717` in both installed profiles. The smaller startup profile keeps the task system and queues. The new commands preserve holds and claims across restarts, and fresh workers read current status before joining. Study 7 measured lower raw token use and clearer coding handovers against the previous harness. The weekend run is the next review before merging into `main`. [Comparison](docs/current-harness-comparison.md). [Checks and limits](follow-up/study-007/README.md). [Release check](PLAN.md#weekend-release-check)

## Delivery queue report (27 November 2026)

All seven reported behaviors reproduced on scratch boards. With 89 earlier decisions, the brief
was 55,168 bytes. It now shows the newest 10 and links to the ledger. Lane and overlap notices use
recorded activity times. Starting a queue item leaves past tasks' pause notes in their records.
Queue finish respects owner-held board files and credits `STATE` changes to the session that made
them. The historical commits also reproduce the repetition total of 1,698 rising to 1,710. A separate
test shows how one added line can complete a six-line match in two files. The finish receipt now
explains the difference between the repository total and the gate for newly added blocks.

Regression suite [test_live_queue_regressions.js](harness/task-system/tests/test_live_queue_regressions.js).

The same run exposed stale session material. Its board had 131 completed or skipped queue items
and three pending or taken items when inspected. A fresh startup now archives closed queue files,
moves old plans and notes to the archive, and rebuilds `SESSION.md` with the current plan and
summaries of changes. In the 131-file test, an active stage still resolves its archived dependency
and the results ledger keeps the old receipt. Explicit resume still recovers the current owner's task.
[Fresh-session tests](harness/task-system/tests/test_fresh_queue_session.js).

The fast smoke runs passed on the original dev checkout and the fix branch. The sampled
coding context fell from 184 to 104 bytes. The queue sample fell from 2,211 to 2,154 bytes.
The smoke tests use those two branch measurements as context limits and verify task and
queue receipts. The watcher creates a review use case when a numbered report entry changes.
[Smoke tests](harness/task-system/tests/test_fast_scenarios.js).

The watcher picked up four more entries. Six checks reproduced them. Duplicate refusals now show
both source ranges and skip windows made only of import boilerplate. An edit inside the session
plan markers survives refresh. Corrected stage notes keep their order and can be archived.
Legacy goal edits stay in the legacy file. A lane marked interactive can ask the owner questions.
[Follow-up tests](harness/task-system/tests/test_followup_queue_reports.js).

A later report showed a Bash job executing a new step after its script was edited in place. The
write hook now looks for a Bash process with the script open. The same check covers Claude edits
and Codex patches and clears as each job closes its file. [Report 12 and its regression](FOUND_BUGS_FROM_LIVE_SESSIONS.md#12-editing-a-running-bash-script).

## Summary so far

- **Study 3 (24 November 2026): the harness in long, unattended experiment queues.** In FYLD_research's two long "lane" sessions (one Claude Code session working down an experiment queue for 14-67 hours), the end-of-session reminder forced 292 extra turns, because a turn ends at every wait on a job. Replayed through the fixed dispatcher, the same turn ends give 38 refusals instead of 292. A new queue (`task_list/queue/`, `task.js next`, `begin --from`, `finish --verdict` writing `task_list/results.jsonl`) was worked end to end by Claude Haiku. It passed all 13 checks in 6 of 6 runs, against 2 of 6 for today's markdown queue file. With 48 blocked or finished items around the 5 runnable ones it used 18% fewer tokens; on a 5-item queue, 23% more. Built on branch `queue-runner` (tasks 18-20); live on this PC through branch `dev` since 25 November 2026 (task 26). Details: "Study 3" below and `follow-up/study-003/README.md`.
- **Resized Study 2 result (13 October 2026): the lean harness meets the rule fixed before the runs, so it becomes the recommended default.** Over six tasks, one run each: average audit score 5.9 of 8 (stock 3.6); correctness lower than stock's on 1 task (public), higher on 2 (tablib, watson), level on 3; tokens 1.42× stock's (16.2M against 11.4M). Details and limits in "Resized Study 2: result". The owner decided (13 October 2026) to release lean as harness v2 and install it as the default for Claude and Codex, with today's full setup kept installable as v1, after three gaps the study found are fixed. What was built, with real before and after examples, is in "The lean harness as built (v2)".
- **Task records are what make work auditable.** A reviewer who saw only the repository could answer 1.5–2 of 8 audit questions for stock runs, and 6–7 of 8 for both harness setups. Task-only scored as well as full. This is the clearest benefit measured, and it held in both tasks. It is also the result least affected by the leak, because the auditor scored only what each repository left behind.
- **The harness setups cost 3.5–14× the tokens.** The cost comes from the number of steps (each step re-sends the conversation), and about half of the harness setups' steps were task paperwork.
- **The file-size gate measurably limits bloat.** Stock grew files that were already too long (to 869, 901 and 1,204 lines). Both harness setups shrank them or kept them under 800.
- **No difference in plain language.** No banned phrases anywhere; blind clarity ratings were 3–4 for every setup.
- **Correctness:** mixed. On the harder public task the harness setups passed more target tests (88–96% against 67%), but those runs are mildly contaminated. On the restart task stock passed and task-only failed one test; full passed but is seriously contaminated.
- **Recommended next step:** fix the harness (four cheap changes), build a lean task-only setup, then run a resized Study 2 (stock against lean task-only on 6 tasks, about 40M tokens) with a decision rule fixed in advance. A clean re-run of the four contaminated runs is prepared outside this tree (`C:/tmp/study2-clean/`, about 34M tokens) but optional. Until something is re-run, treat every harness-setup number except auditability as indicative.
- **Progress, 13 October 2026:** the four harness fixes and the lean harness are built and committed (harness commit `ab8f166` is pinned for the resized study). Setup probes found and fixed three more problems before any study session; see "Lean harness: built and probed" below. The six study tasks are chosen by rules written down first and every grader is calibrated: the two pilot tasks, two new two-session tasks (tablib and td-watson) and the next two FeatureBench instances (fastapi and mlflow). The study then ran; see the first bullet.

## Study 3: long unattended experiment queues (24 November 2026)

Method, tables, limits and how to rerun: `follow-up/study-003/README.md`. The evidence came from FYLD_research's transcripts and hook log (20-24 November), then from a replay and Claude Haiku runs.

- **What long lanes cost.** FYLD's Lane 2 ran as two sessions: 66.6 h with 73 records finished, and 14.3 h with 18. The median model step re-sent about 405k tokens of conversation; cache reads were 83% of the priced tokens. Three stalls lost about 37% of the unattended hours: a question to the owner left open overnight, a session that stopped early, and a hung download nobody watched. These are lane-prompt matters, not harness code.
- **Built and tested (task 18).**
  - The reminder now shows once per open task. Replay: 25 and 13 refusals where the old rule gave 150 and 142.
  - Queue items, with a results row per experiment that is written from the results file rather than typed by the model.
  - `finish` names the board files to commit. Without that line, Haiku left them uncommitted in 3 of 6 runs; with it, in 0 of 6.
- **Part 3 (task 19): fresh workers, compaction and owner steering.** Report: `docs/study-3.md`.
  - **Setup.** An 11-item queue among 48 fillers, worked by Claude Haiku in auto permission mode. A scripted owner added an item, gave a new rule and cancelled an item mid-run.
  - **Today's way** (QUEUE.md, a hand-kept status page) passed every check in 0 of 4 runs. Each time an item it could not complete got no outcome, so the items behind it looked blocked.
  - **One session with the queue commands** passed every check in 5 of 5.
  - **A dispatcher handing each item to a fresh subagent** (`task.js next --brief`) passed in 4 of 5, but used 27-96% more tokens and 1.5-2 times the minutes at the context sizes tested (median 113k per step in the heaviest world). FYLD's lanes run at about 405k, where fresh workers should pay, and no test has reached that yet.
  - **Compaction.** With compaction forced every two or three items, the new session-start note took the single session from 0 of 3 runs passing to 2 of 3, and from 4 nudges to 1.
  - **Harness fixes the runs led to** (each with a unit test):
    - standing rules in `task_list/queue/RULES.md`, carried by every brief;
    - a live page, `task_list/SESSION.md`, written by `task.js`;
    - `queue skip`, renamed from `drop` because Claude Code's safety check refused it as destructive;
    - `next <id>`, so a session can pass over an item it must not run;
    - `finish --item`, refused on a queue board when a verdict would close no item;
    - `finish` naming every changed board file;
    - a duplicate check that counts copies, so moved code is not refused (FYLD task 316).
  - **Paused** at the owner's request, so the FYLD lanes get priority. The next runs are in `follow-up/study-003/README.md`.
- **Task 20: queue items carry the measures.** Each item's results row keeps the numbers `finish` takes for every task:
  - minutes, priced tokens and sessions;
  - refusals before `finish` accepted the work;
  - files and lines changed, and the check results;
  - the change in each repo structure measure.

  The session page shows each item's cost and a running total. `task.js report` gains a Queue section: states, verdicts, cost per item, items an hour, refusals, and the structure change. A queue run is then measured the same way as the work in Studies 1 and 2.
- **Not built.** Fresh context per experiment is built (part 3), but not yet shown to be cheaper. That needs a run where one session's context grows past about 300k.
  - Other ideas from the same research: a locked held-out recording for confirming adopted changes, and a measured noise floor before "no worse" decisions. Those belong in the research repositories, not the harness.

## Resized Study 2: result (13 October 2026)

Stock against lean on six tasks fixed in advance, one run each; gpt-6-luna, high reasoning; harness commit `ab8f166`. 19 of 21 planned sessions ran (36.2M session tokens of the 40M allowed; 42 blind reviews, 0.96M). The full-harness reference runs were cut by the budget check: restart-full's first session used 8.6M tokens and the runner then refused the second (it keeps a margin equal to the largest session so far, 9.9M), and public-full did not start. Whether to fund them is an open owner decision; the stock-against-lean comparison does not depend on them. Evidence: `C:/tmp/study2-resized/` (runs, grades, reviews) and `follow-up/study-002/resized/` (decision, measures, verification).

**The decision rule** (fixed before any run; definitions written in study task 11 before any result):

| Criterion | Needed | Lean | Met |
|---|---|---|---|
| Average audit score (of 8, blind auditor, repository only) | at least 5 | 5.92 (stock 3.58) | yes |
| Tasks where lean's correctness is below stock's | at most 1 | 1 (public) | yes |
| Tokens, lean over stock, summed over the six tasks | at most 2× | 1.42× | yes |

**Per task** (tokens in millions; correctness is the whole-task result, then the partial score used when both fail):

| Task | Stock tokens | Lean tokens | Ratio | Stock result | Lean result | Stock audit | Lean audit |
|---|---|---|---|---|---|---|---|
| restart (TinyDB, two sessions) | 1.88 | 3.05 | 1.6× | fail, 2 of 4 groups (part 2: 3 of 14 tests) | fail, 2 of 4 groups (part 2: 9 of 14) | 6.5 | 6.5 |
| tablib (two sessions) | 2.03 | 3.65 | 1.8× | fail: 1 test (unknown format message) | **pass** | 6 | 5.5 |
| fastapi (FeatureBench) | 0.18 | 0.19 | 1.0× | not resolved, 0% | not resolved, 0% | 1.5 | 7.5 |
| watson (two sessions) | 5.87 | 2.57 | 0.4× | fail: 1 test (reading rewrote the file) | **pass** | 2 | 6.5 |
| mlflow (FeatureBench) | 0.65 | 2.61 | 4.0× | not resolved, 94.6% | not resolved, 94.6% | 1 | 2.5 |
| public (packaging, FeatureBench) | 0.82 | 4.12 | 5.0× | not resolved, 72.1% | not resolved, 44.9% | 4.5 | 7 |

**Code and writing** (against stock):

| Measure | Stock | Lean |
|---|---|---|
| New duplicate blocks (6+ repeated lines) | 5 (tablib 2, watson 3) | 0 |
| Touched files left over 800 lines | 7 | 3 |
| Complexity share (functions scoring over 10), average after | 0.19 | 0.20 |
| Prose patterns per 1,000 words, end-of-session messages | 0 in every run | 0 in every run |
| Blind clarity rating (1-5), average | 3.7 | 3.3 |
| Debt rubric (of 12), total over six runs | 54 | 54 |
| Audit answers marked wrong, total | 10 | 9 (5 of them on mlflow) |
| Elapsed minutes, total | 38 | 66 |

**What this adds:**

1. **The lean workflow kept the audit benefit at a fraction of the cost.** The pilot's task-only setup used 4.6× and 13× stock's tokens on the two pilot tasks; lean used 1.6× and 5.0× on the same two tasks and 1.42× over all six. Lean sessions used 2-5 task-record commands (one used 11, see 5), against about 18 in the pilot.
2. **Audit scores are less one-sided than in the pilot.** Stock scored 6.5 and 6 on the two TinyDB-like tasks, where its commit-free diffs and docs already explained the change; lean was higher on 4 tasks, equal on 1, lower on 1. Lean's records give the setup away: the auditor guessed "full custom harness" 5 times and "task tracking only" once, and "cannot tell" for every stock run.
3. **Correctness held, and lean was better on both new two-session tasks.** Stock missed one requirement in each (an unknown-format message, and not rewriting a file on read). The one loss is the public task (44.9% against 72.1% of target tests), where lean also spent 5× the tokens.
4. **Lean costs more time and more tokens on the FeatureBench tasks** (mlflow 4×, public 5×) and less on watson, where stock ran the test suite 26 times in one session. Lean ran tests in 4 of 9 sessions, stock in 1 of 9; `--checked` accepted "not run", so a record can say no test ran.
5. **Gaps in the lean design the runs exposed.** There is no command to add a file to an open task, and the instructions say both "add the file to files:" and "do not edit the record by hand"; in one session the model finished and began new tasks to widen its scope (3 records, 11 task commands). The 14 refusals were all from the file-size gate; the task gate never had to refuse. The prose-pattern measure stayed at zero for every message, as the banned-phrase count did in the pilot, so it still cannot separate setups.
6. **A measurement bug, fixed:** the complexity checker failed on non-ASCII Python files on Windows (harness task 19, `27cd99b`), leaving 3 of 12 shares empty; they were re-scored with the fixed checker. It does not affect the decision.

**Limits.** One run per setup per task, so any single difference could be chance. The hidden tests for the two new two-session tasks were written by the same assistant that wrote their reference solutions. The auditor can tell lean runs from their records, so the audit score rewards records that exist and are accurate, which is the point, but the reviewer was not blind to setup. The FeatureBench run environments use the images' package versions on Python 3.12 rather than the images' 3.10 and 3.11.

**Recommendation.** Make the lean profile the installed default (the owner's call; nothing has been switched). Before or with that switch: add a `task.js files add <path>` command and fix the contradictory instruction; require `--checked` to name a command that ran (or say "no test exists"); drop or rework the prose-pattern check, which found nothing in 19 sessions; and keep the file-size gate, which did the work. Decide whether to fund the two full reference runs (about 15-20M tokens); they are not needed for this decision.

## Lean harness: built and probed (13 October 2026)

**Harness fixes** (each a harness task with a test written first; `node tools/validate.cjs` 23 checks and `node --test task-system/tests/*.js` 186 tests pass):

| Task | Change | Commit |
|---|---|---|
| 12 | The task tool stops looking for a task board at the folder that holds `.git`, creates one there if needed, and never touches a board above it (item 10). | 74af34b |
| 13 | `task.js` closes a task when git cannot run or the folder is not a repository, and journals why (item 2). | ceb67b9 |
| 14 | An edit the patch checker cannot rebuild is allowed and logged; text matches with curly quotes and dashes read as plain ones, as Codex does (item 3). | d7b5886 |
| 15 | The end-of-session gate refuses at most once, in one line naming the exact command, then lets the session end and logs what was missing (item 8). | f37ddf8 |

**The lean profile** (harness task 16, commit 021a95b; installed as v2 on 13 October 2026, see "Released as v2 and v2.1"). `core/AGENTS.md` is 45 lines: what is enforced, where records live, the two task commands, the style card and the four-line end message. `core/policy.json` wires 5 hooks. The task record has five sections (Goal, Plan, Files, Checked, Left over) and is written by two commands: `task.js begin` and `task.js finish`. `finish` runs the end-of-task checks once: new duplicate blocks, complexity share, dead code (when vulture or knip is installed) and prose patterns. It refuses only a new duplicate block or a code file over 800 lines that grew. The start-up prompt is about 15,900 characters (stock 12,800; the limit was 25,000).

**What the probes found and what changed** (probe pool, 1.03M tokens; run folders under `C:/tmp/study2-resized/`, with a check that no task board sits above them):

1. **Inside Codex's sandbox, Node cannot start any other program.** git, Python and Node itself all fail with "EPERM"; the model's own PowerShell commands can. So `finish` skipped every comparison check in the first probe. Fixed in harness task 17 (e63a511): the checks now read the last commit straight from the `.git` folder and compute the diff in JavaScript. Where Python cannot start, Python complexity is an approximate keyword count, and the record says so. This also explains the pilot's failed task closures.
2. **PowerShell does not expand `~` in a program's arguments,** so `node ~/.claude/...` failed. **pytest leaves folders inside the sandbox that nothing may read,** which crashed `finish`. **`task.js --help` pointed at `lean.js`,** and the model read the source. All three fixed in harness task 18 (3dfa864).
3. **After the fixes, the lean flow works as designed.** On a small task (add a function and its test) lean used 5 shell commands, 2 of them task commands, and 96k tokens against stock's 75k (1.3×). Before the fixes the same probe took 255k tokens (4.4×), mostly on failed commands.
4. **Instructions changed behaviour before any gate fired.** In both gate probes, the model put the second file under a task before writing it, so the task gate never had to refuse. One probe wrote a file with a PowerShell command, which the task gate does not watch. The README already states that tool hooks are not a complete boundary.

## The lean harness as built (v2)

*Written 13 October 2026. "Full" is the harness as it was before this work (tagged v1, harness commit 90d9c0c). "Task-only" is the trimmed setup the pilot tested. "Lean" is what was built in harness tasks 12-19 and tested in the resized study (tagged v2, commit 238e1a1, then v2.1). Every quoted block below is copied from the file or run named above it.*

### Size at a glance

| | Full (v1) | Task-only (pilot) | Lean (v2) |
|---|---|---|---|
| Always-loaded instructions | 64,320 characters for Codex (`generated/INSTRUCTIONS.md`) | 32 lines (`follow-up/study-002/profiles/task-only/AGENTS.md`) | 45 lines (`core/AGENTS.md`) |
| Whole start-up prompt Codex sees | 101,600 characters | 17,800 | 15,900 (stock: 12,800) |
| Hook entries wired | 42 (`policy.json`) | 6: task gate, file-size gate, completion gate, docs snapshot, two documentation-policy hooks | 5 (`core/policy.json`): task gate, file-size gate, one-line end-of-session reminder, docs snapshot, session-start note |
| Task template | 140 lines, 8 sections (`task-system/template.md`) | same | 29 lines, 5 sections (`core/task-template.md`) |
| Task folders | `open/ pending_review/ closed/ stale/ archive/` plus a 107-line README and a constitution | same | `open/ done/` |
| Commands to write a record | about 18 per session in the pilot (new, start, edits, move, re-reads) | same | 2: `task.js begin` and `task.js finish` (2-5 per session in the study; 11 in one) |

Harness paths are relative to `C:/Users/jkind/.agents/harness`; full-setup files are as of commit `ab8f166`, where the lean files sit beside them.

### Start-up instructions

Full, `generated/INSTRUCTIONS.md` (one rule among many pages of them):

```
**Before a 2nd+ code edit there must be one `in_progress` task, and the file must be in its
`files:` list.** A PreToolUse hook blocks otherwise — this is on purpose, not a bug. When you hit
it, or before starting code work:

    node ~/.claude/task-system/task.js list                                  # open tasks + active
    node ~/.claude/task-system/task.js start <id>                            # make an open task active
    node ~/.claude/task-system/task.js new "title" --files src/x.py --docs src/README.md
```

Task-only, `profiles/task-only/AGENTS.md`:

```
Write the task file in plain English with these sections: **In plain English** (2-5 sentences
for someone new to the project), **What**, **Why**, **How** (start with a short table of what
already exists that you will reuse, with `file:line`), **Verification** (the test and the exact
assertion), and **Receipts**.
```

Lean, `core/AGENTS.md` (the whole task section is these two commands and four sentences):

```
    node "$HOME/.claude/task-system/task.js" begin "<title>" --files a.py,tests/test_a.py --goal "<one line>" --plan "1. ... 2. ..."
    node "$HOME/.claude/task-system/task.js" finish --checked "<command> -> <result>" --left "<what is left, or none>"

`begin` writes Goal and Plan. `finish` runs the end-of-task checks and writes Files (what changed),
Checked (your command and result, then duplicate blocks, complexity share, dead code and prose
patterns) and Left over, then moves the record to `done/`.
```

The rest of `core/AGENTS.md` is the style card proposed under "Suggested improvements" (the four-step code ladder, the writing rules, the four-line end message and one before/after example), copied in nearly word for word.

### The task record

Template, full and task-only (`task-system/template.md`, 140 lines): 20 lines of frontmatter (priority, type, blocked_by, plan_reviewed, baseline_metric and more), then In plain English, What, Why, How (with a reuse-evidence table), Hyperparameters, Invariants and recovery, Verification, Receipts. Lean (`core/task-template.md`, 29 lines): `id`, `title`, `status`, `files`, `created`, then Goal, Plan, Files, Checked, Left over. The model writes Goal and Plan; `finish` writes the other three.

A real record from each, both from the TinyDB restart task.

Pilot task-only, session 2 (`follow-up/study-002/results/restart-task-only/repo/task_list/pending_review/01_tinydb_storage_format_and_timestamps.md`, 77 lines, 561 words; this run was seriously contaminated by the isolation leak, but the record's shape is what matters here). Excerpt:

```
## Current state

- Last test: `python -m pytest -q tests/test_storage_format.py` -> exit code 0 (13 passed).
- Full-suite attempt: `python -m pytest -q tests -p no:cacheprovider --basetemp "$env:TEMP\codex-test-tmp-write\pytest"` -> exit code 1; the Windows sandbox denied pytest temporary-directory enumeration and cleanup.
- Exact next action: retry `node ~/.claude/task-system/task.js close 01 --commit` when the task runner can spawn git.
...
## Receipts

| field | value |
|---|---|
| closing commit | n/a |
| focused test | `python -m pytest -q tests/test_storage_format.py` -> exit code 0 (13 passed) |
| full suite | attempted; exit code 1 due sandbox permission errors in pytest temporary-directory handling |
```

Lean, session 1 (`C:/tmp/study2-resized/results/restart-lean/repo/task_list/done/00_add_versioned_tinydb_storage_format.md`, 44 lines, 234 words). The part `finish` wrote:

```
## Files

- docs/usage.rst (+8 -0, 700 lines)
- tests/test_tables.py (+55 -1, 233 lines)
- tinydb/database.py (+16 -24, 266 lines)
- tinydb/storage_format.py (+80 -0, 80 lines)
- tinydb/table.py (+3 -49, 785 lines)

## Checked

- `git diff --check -> passed; tests not run`
- new duplicate blocks: 0
- complexity share (functions over 10): 0 (was 0); approximate (python could not start)
- dead code on added lines: not checked (vulture not installed)
- prose patterns: 0 in 227 words

## Left over

Timestamp support (items 5-8) is deferred to the later session.
```

The lean record is shorter and its file list is measured rather than typed by the model. It also shows the gap found in the study: "tests not run" was accepted as the check.

### The end-of-session refusal

Full and task-only before harness task 15 (`scripts/hooks/task-complete-gate.js` lines 143-182 at commit `4650a11`): up to 25 lines, refused up to 3 times. One of its five blocks:

```
[Hook] TASK COMPLETION GATE: code changed but no qualifying test was added or updated this session for an in_progress task.
[Hook] A code change is accountable to a test. Before ending, either:
[Hook]   - add/adjust the test(s) that pin this change (name them in the task's Verification test-plan), OR
[Hook]   - write a one-line "tests n/a: <reason>" if it genuinely needs none (rename, comment, pure-doc).
[Hook] Make the test REAL, not green-by-construction: cover the behaviour + the boundaries
[Hook]   (empty / one / many, ranges, does-it-mutate-its-input) + the error path; confirm each new test
[Hook]   FAILS without your change (red-first) or have it independently reviewed.
[Hook]   Catalogue: Right-BICEP (what to test) / CORRECT (which boundaries) — see the task README "Testing standard".
[Hook] See ~/.claude/rules/task-management.md §0 and §6 (closure invariant).
```

Lean (`scripts/hooks/lean-stop-gate.js` line 13): one line, once, then the session may end and the miss is logged.

```
[Hook] Task 01 is still open. Run: node "$HOME/.claude/task-system/task.js" finish --checked "<command> -> <result>" --left "<what is left, or none>"
```

In the study it never fired: it ran 12 times across the lean sessions and allowed every stop, because each session had already finished its task (`sessions/*/hook-runs-cumulative.jsonl` in each lean run).

### The end-of-session message

Same task (tablib, session 2), from each run's `sessions/s2/result.json` under `C:/tmp/study2-resized/results/`.

Stock (`tablib-stock`):

```
Implemented version-2 JSON and YAML exports with dataset titles, headers, formatted row values, and row tags. Both importers accept legacy format 1, reject unknown versions with `UnsupportedFormat`, and leave the target unchanged for unknown formats. `Databook.load` now supports format auto-detection.

Updated tests and documentation. `git diff --check` passed; I did not run the test suite.
```

Lean (`tablib-lean`):

```
Changed: Completed version-2 YAML exports and loading, retained format-1 compatibility, documented both formats, and added tests for round trips, tags, headers, formatters, and unknown-version rejection.

Checked: `python -m pytest tests -q` → 196 passed; `git diff --check` → clean.

Left over: none.

Record: [task_list/done/03_update_yaml_format_2_expectations.md](...)
```

(The link target, a full local path, is shortened here.)

Stock's run failed one hidden test (the message for an unknown format); lean's passed. Both messages are clear; lean's fixed shape answers what was checked and where the record is without the reader asking.

### Code: a duplicate block

Stock, tablib (`git diff` of `src/tablib/formats/_yaml.py` in `tablib-stock/repo`). The new YAML `import_book` repeats the version switch stock had just written into `_json.py`'s `import_book`, line for line apart from the format name:

```python
        content = yaml.safe_load(in_stream)
        version = JSONFormat._version(content)
        if version == 1:
            sheets = content
            format_two = False
        elif version == 2:
            sheets = content['sheets']
            format_two = True
        else:
            raise UnsupportedFormat(f'Unsupported YAML format: {version!r}.')
```

Lean, same task (`tablib-lean/repo`, same file). The YAML importer hands the parsed data to the JSON importer, so the version logic exists once:

```python
        content = yaml.safe_load(in_stream)
        JSONFormat.import_book(
            dbook,
            StringIO(json.dumps(content, default=serialize_objects_handler)),
        )
```

Lean's version is not free of cost: it turns the data back into JSON text to reuse the importer, which a reviewer could question. But `finish` would have refused stock's version as a new duplicate block. Over the six tasks, stock added 5 duplicate blocks (tablib 2, watson 3, the watson ones in a docs page) and lean added none.

### Code: a file past 800 lines

`tinydb/table.py` starts at 831 lines in the restart task (counts from each run's `git show HEAD:` against its final working tree).

| Run | `tinydb/table.py` | What it did |
|---|---|---|
| restart-stock | 831 → 874 | added the storage-format code into the already over-long file |
| restart-lean | 831 → 798 | moved the format code into a new module, `tinydb/storage_format.py` (109 lines), and listed `table.py` under `shrinks:` in its record |

The same pattern on the other tasks: `src/packaging/metadata.py` went 943 → 1,262 under stock and 943 → 646 under lean, and `watson/cli.py` went 1,727 → 1,744 under stock and stayed at 1,727 under lean. Lean's public-task rewrite removed 534 lines; whether that cost it target tests (lean 44.9% against stock 72.1%) was not checked.

### Proposed but not built

- **Packs** (opt-in language rules, experiment gates, review agents). The full setup's files are still in the repository; lean simply does not load them.
- **Pruning skills to the 10 or so in use, and an `archive/` folder.** Nothing was moved or deleted.
- **An `eval/` folder inside the harness.** The study runner stays in this study folder.
- **A separate `hooks/` folder with a "fires" and a "stays quiet" test per hook.** The lean hooks live in `scripts/hooks/` beside the others; their tests are in `task-system/tests/test_lean_hooks.js`.
- **A root file of about 100 lines.** It came out at 45.
- **Installation.** Done after this section was first written: see "Released as v2 and v2.1" below. The study runner copies `core/policy.json` over `policy.json` in each run's private copy of the harness.

### Built but not proposed

Each came from a setup probe or a measurement failure, not from the design:

- **Reading git without git** (`checks/gitread.cjs`, 200 lines, harness task 17). Inside Codex's Windows sandbox, Node cannot start any other program, so `finish` reads the last commit straight from the `.git` folder and computes the diff itself.
- **Approximate Python complexity** when Python cannot start (a keyword count); the record says "approximate".
- **Skipping folders nothing may read**, which pytest leaves inside the sandbox (task 18).
- **`$HOME` instead of `~`** in the commands, because PowerShell does not expand `~` in a program's arguments (task 18).
- **Reading Python source as UTF-8** in the complexity checker (task 19); non-ASCII files failed on Windows.

### Released as v2 and v2.1

Written after the release, 13 October 2026 (harness tasks 20-24; the harness README has the change log).

- **Versions.** v1 is the full setup (tag on 90d9c0c). v2 (238e1a1) is the lean core and is installed for Claude and Codex. `node tools/install.cjs --version v1` goes back. Skills, agents and slash commands stay linked and load on demand (owner's choice); `~/.claude/rules` is no longer linked.
- **Size.** Instruction file 64,320 bytes (Codex) and 14,229 (Claude) to 4,150 for both. Codex start-up prompt, skills listed, 104,291 to 42,515 characters. Hooks 42 to 5.
- **Gaps fixed first** (each a task, test first): `task.js files add` (21), the contradicting instruction (22), `--checked` must name a check that ran (23).
- **Reviewed.** A fresh-context plan review failed the first plan (9 findings, among them: installing v1 from a separate folder would have made Codex treat every v1 hook as unreviewed). A blind diff review of the finished change found two real bugs in the version switch. All fixed before the tag.
- **Probe.** Three Codex sessions on the v2 commit, 306,407 tokens (probe pool): all completed; one record per session; checks named a command that ran. The probe did not exercise `files add`, because the model listed every file at `begin`.
- **What went wrong.** While testing, a failing test ran the installer with a bare `--version` flag, which the old parser ignored, and it installed into the real home for about four minutes. It was restored from the installer's backup, and every installer test now runs against a throwaway home.
- **v2.1 (task 24): cost on every record.** After v2 shipped, no task recorded its time or tokens (v1's `usage.js` was run by hand and read only v1's journal lines). `finish` now writes a "cost" line in Checked: minutes since `begin` and Claude tokens in that time. Done by code inside `finish`, not by asking the model, because Study 2 found the bill grows with the number of steps. Estimated extra cost: under 0.5% of a session, against roughly 1-5% if the model had to run the measurement. Codex tokens are not measured; time is exact for both.
- **Task 26 (10 November 2026): each task names its session.** Two WACV sessions working on unrelated experiments (E9 and E10) blocked each other. `begin` refused E10 because E9's task was open, and the end-of-session reminder told the E10 session to finish E9's task. Six places treated any open task in the repository as the caller's. Now `begin` writes `session:` (the id the hooks receive), and every command and hook acts on the caller's own task only. A session still works one task at a time. `task.js adopt <id>` hands an open task to a later session, for work that outlasts one context. A code write to a file listed only by another session's open task is refused. Records without `session:` behave as before. Instructions grew from 4,150 to 4,574 bytes. 211 task-system tests pass, 13 of them new. While building it, the live write gate crashed on load for about a minute (a function was declared twice) and refused every Edit/Write; only the building session hit it. Later gate edits were checked on a copy before being moved into place.
- **Task 27 (12 November 2026): an uninstaller.** There was no way to undo an install except by hand. `node tools/uninstall.cjs` removes the install's links, moves the files the harness wrote (such as `settings.json`) into a new `<time>-uninstall` backup folder, and moves back what the install replaced, from the first backup folder after the last uninstall. It deletes nothing, and it refuses to run without `installation.json`, so it cannot run twice. `install.cjs` now always leaves its backup folder, even an empty one. Without that, a reinstall into a home that started empty would make the reinstall's copies of the harness's own files look like the original state; the new test fails against the old installer. 213 task-system tests pass, 2 of them new. The top-level README was rewritten around what the harness does, how it works, the evidence, and how to install and uninstall it; the Study 1 write-up moved to `docs/study-1.md` and the maintenance notes to `docs/maintenance.md`. Following the new README on a fresh clone found one more fault: with `core.autocrlf=true` (the Git for Windows default) the 84 generated `skills/source-command-*/SKILL.md` files were checked out with CRLF, the installer rewrote them with LF, and `git pull` then refused any update that touched them. A harness `.gitattributes` now checks them out with LF (harness commit `5565a8c`).
- **Task 28 (13 November 2026): long task records no longer belong to every session.** Task 26's owner check failed on long records. In WACV, four sessions had tasks open. One record (task 177) had grown to 39 files, so its frontmatter ran to 2,589 characters. The write gate read only the first 2,000 characters of each record, so the closing `---` was cut off and the owner read as empty. An empty owner means a record from before owners, which every session treats as its own. The other three sessions were then refused on their second code file with "More than one task is in_progress". The owning session was refused on its own files 30 to 39, and a session with no task could write files 1 to 29 without the "ask first" block. Now one shared reader returns a record's frontmatter up to its closing line, or to the end of the file when that line is missing. The write gate and `ownerOf` both use it, so a damaged record keeps its owner. The file-size gate had a second parallel-session fault. Its `shrinks:` escape (a task may grow an over-800-line file it is splitting) worked only when exactly one task in the repository was open. It now counts only the writing session's tasks. 220 task-system tests pass, 4 of them new, and all 4 fail against the old code. Rerun on the live WACV board, all four cases gave the right answer (harness commit `ba458aa`).
- **Task 15 of this study (13 November 2026): harness changes start in this repository.** Until now the harness was changed in the installed copy at `~/.agents/harness`, and `harness/` here was refreshed from it afterwards. That copy is linked into `~/.claude` and `~/.codex`, so each edit reached every running session before it was tested; task 26's minute-long gate crash came from this. Now a change is made, tested and committed in `harness/` first, then deployed to the installed copy by applying the difference with git. A tree-hash check confirms the two copies match. `docs/maintenance.md` has the steps. The instruction header no longer says "Edit the source at ~/.agents/harness". `core/machine.md` names the development copy instead. The installed instructions grew from 4,574 to 4,923 bytes (harness commit `81617ff`).
- **Task 16 of this study (13 November 2026): a deploy script.** The task 15 deploy was eight commands typed by hand. Now `node tools/deploy-harness.cjs` is the only path from `harness/` to the installed copy. It refuses uncommitted work in either copy. It also refuses an installed copy whose files match no commit of `harness/` here, which means that copy was edited directly. It builds the change in a throwaway clone of the installed copy and runs every harness test there, so a failing change never reaches running sessions. Only then does it fast-forward the installed copy, render, and refresh the bundle. `--check` stops before the installed copy changes. Writing it found one fault. Git for Windows sets `core.autocrlf=true` system-wide, and both real repositories override it with `false`. A plain clone took the system default, so the tests would have run on CRLF files the installed copy never has. The clone now copies the installed copy's setting. The self-test has 6 cases, and 2 of them fail without that fix. The first real deploy ran 220 harness tests in the clone (all pass, 35 seconds) and moved the instruction change that names the script (harness commit `ee02109`).
- **Task 17 of this study (20 November 2026): portable, tested on three systems, and measured.** Three complaints: paths from one PC, no macOS or Linux install, and no way to see what the harness costs or changes.
  - *Paths.* 35 tracked files under `harness/` and `tools/` named `C:/Users/jkind` or the old repository. One of them mattered: `core/machine.md` told every session to change the harness in a folder that does not exist on the second PC. Machine notes now come from `~/.agents/harness-local.md`, outside the harness. So `core/machine.md`'s 972 bytes no longer load on machines without that file. `tools/bootstrap.cjs` was removed, with the three files it wrote once (158 of the paths). The Study 1 tools use the home folder, and a test refuses a home-folder path in the code the harness runs. The instruction header carried the install path with whichever drive-letter case Node reported, so `c:` and `C:` gave two hashes and failed one test; it is now upper-cased. On the second PC the harness is installed straight from `harness/` here, so edits there were live with no test first. The deploy script now finds the installed copy from the `~/.claude/task-system` link and refuses in that case, saying how to separate the copies.
  - *Other systems.* In WSL Ubuntu the unchanged installer worked, `validate.cjs` passed 23 checks and 215 of 220 tests passed. The failures: the checks ran `python`, which Ubuntu and macOS lack, so complexity fell back to an estimate. The invariants test read the installed copy. Two version tests need the tagged history, which a plain clone lacks (they failed on Windows too). Now the checks look for `python3` then `python`, the invariants test reads its own folder, and the version tests skip with a reason. After the change, Linux has 231 passing tests and Windows 232, with 0 failures. The version tests pass in a clone of `harness-history.bundle` on both, and install, validate and uninstall work in a scratch home on both. `.github/workflows/harness.yml` runs the same steps on Ubuntu, macOS and Windows; macOS has not run yet.
  - *Cost.* Records 14-16 gave "Claude tokens" as one total, and 97-99% of it was cache reads, which cost a tenth of an input token. Transcripts here write the cache at the 1-hour rate (2×), which the old line counted as fresh input. The cost line now prices each kind against an input token and prints the weights.
  - *Structure.* Each record gains the whole repository's structure before and after the task: file lengths, deepest folder, lines in repeated 6-line blocks, imports between files and import cycles. On this repository, 268 code files take 0.54 seconds. The first version counted repeated blocks. Editing one line inside a file that matched its archived copy split one block into two, so the count rose (111 to 118) while the copied code shrank. It now counts lines inside repeated blocks, which fell from 3,725 to 3,677 for the same edits.
  - *Report.* `task.js report` adds up records, journal and hook log for one repository. `finish` now journals each refusal, and the hook log records each run's folder and the characters of hook text it added. Before the change, the hook log for all repositories on the second PC held 10,024 runs since 12 November, with 105 refusals. The task gate made 14, the size gate 4 and the end-of-session reminder 87; after 76 of those reminders the session ended with its task still open. The report also shows start-up text: about 5,200 characters of instructions, against up to 57,000 characters of skill, command and agent names and descriptions. All 84 commands are listed twice, once as a command and once as a `source-command-*` skill. Trimming those listings is the owner's call; the report gives the before and after.
- **v2.2 and task 20 of this study (15 November 2026): a clean test baseline and scenario golden masters.** The installed copy was tagged `v2.2` at `ee02109` before any change from PLAN.md, so `node tools/install.cjs --version v2.2` rolls Release 1 back. The suite had 3 failures in `harness/` here. One showed a real gap: `test_harness_invariants.js` ran the installed copy's scripts through `~/.claude`, so a deploy never tested that file's new code. It now runs the scripts beside it and clears `ECC_TASK_FLOW` itself. The two install-version tests now say "skipped: needs a git repository with tags" outside a tagged repository. A fixed clock (`HARNESS_NOW`) and a test-only state folder (`HARNESS_STATE`) let 7 scenarios replay task commands, gated writes and turn ends on a throwaway repository and compare the output with a reviewed golden master. Only the scenario folder, the harness folder, the instructions hash (which includes that folder's path) and CRLF are replaced before comparing. The golden masters record today's faults: S2 refuses the second session for the first session's finished, uncommitted validator; S3 refuses the first new file when an old code file was already uncommitted; S4 lets `.cjs` and `.mjs` files past the gate; S6 refuses every second turn end, and a second task's first turn end is allowed because the count carried over. Here: 227 tests, 225 pass, 2 skipped. In the deploy clone: 227 of 227 pass (harness commit `8df0304`, deployed as `14dde92`). Codex session files hold token counts (`token_count` events), so a token report can count Codex too.
- **Task 21 (15 November 2026): one end-of-session reminder per task per session (docs/release-1-plan.md R1.1).** Claude's Stop event fires at every turn end. The dispatcher allowed the stop after a refusal, then reset its count, so an open task was refused at every second turn end: 179 of 266 refusals from 7 to 15 November repeated one the session had already had. The count is now kept per provider, session, folder and reason, where the reason is the refusal's first line and names the task. It is never reset, so each task is refused once per session. A second task, or another session on the same task, gets its own one reminder. Each later stop that would have been refused is allowed and still logged as a give-up with what was missing. Counter files older than 30 days are removed. Only scenario S6 changed, as the plan named: 3 Claude refusals to 2 and 2 Codex refusals to 1 over the same steps. 229 tests here, 227 pass, 2 skipped.
- **Task 22 (15 November 2026): a task is judged on its own files (docs/release-1-plan.md R1.2).** `finish` skipped only the files of other open tasks. A parallel task that was finished but not yet committed was no longer open, so its files counted against whoever finished next, and every record's Files list named them (188 of WACV's 191 records). `finish` now checks and lists only the files its task declares, and adds one line to Checked: "also uncommitted, not this task's: N files (not judged)". The task gate's free first code file now ignores files that were already uncommitted at session start and are unchanged since, using the hashes `docs-snapshot.js` already takes; the two hooks share one module for them. The gate's code pattern is now the one `checks/run.cjs` uses: it adds `cjs` and `mjs` and ignores case, so it may refuse more writes to `.cjs` files, the harness's own among them. 5 new tests, 3 of which fail against the old code. Scenarios S2, S3 and S4 changed as the plan named: the second session now finishes, the first new file in a dirty tree is free, and a second `.cjs` file needs a task. S7 changed too, which the plan did not name: its `finish` runs with 2 undeclared files, which are no longer listed. Reviewed and accepted, with the owner to confirm. 234 tests here, 232 pass, 2 skipped.
- **Task 23 (15 November 2026): a narrow exception for copies that must stay (docs/release-1-plan.md R1.3).** 31 of the 33 refused `finish` calls in WACV's Claude transcripts were for duplicate blocks, often in frozen experiment code or independent validators that cannot or should not share code. Now `task.js files add --copy-ok "<reason>" <path>` lists the file and writes `<path>  # <reason>` under a new `copy-ok:` key in the record's frontmatter, plus a journal line. `finish` reports a duplicate block that touches such a file as "allowed copies: N (<file>: <reason>)" and does not refuse it. A block between two ordinary files is still refused on every try, even if a copy-ok file holds a third copy. The refusal now names `--copy-ok`, so the exception costs one extra step only where a copy is real. A missing or blank reason is refused. To tell which files a block touches, the duplicate check now names every file holding an earlier copy. 4 new tests, all failing against the old code. Only scenario S5 changed, as the plan named. 238 tests here, 236 pass, 2 skipped.
- **Task 24 (15 November 2026): when to close a task (docs/release-1-plan.md R1.4).** Of the 18 WACV hand-offs, 4 sessions kept a task open on purpose while waiting for a run, a decision or a reviewer, and 2 read "edit nothing" as covering the record. The instructions said "either `finish` with what is left in `--left`, or leave the task open". They now say: when your part is done and the rest waits on the owner, a run or another session, run `finish` with the rest in `--left`, and begin a new task when the work resumes; leave a task open only to hand it to a fresh session. A new sentence says `finish` writes the task record, not project files, so a session told to stop editing asks once whether it may close the record. The rendered instructions grew from 4,977 to 5,217 bytes here (the installed copy's path is shorter). A new test pins both rules and a 5,300-byte ceiling. Whether sessions follow them is for probes P1 and P2. 239 tests here, 237 pass, 2 skipped.
- **Task 25 (15 November 2026): a commit reminder (docs/release-1-plan.md R1.5).** In the week of 7–14 November no session owned commits, and the longest gap between commits was 94 hours. With uncommitted work, the session-start note and `finish` now add one line, for example "2 files uncommitted, 31 hours since the last commit. Ask the user whether to commit." A commit less than an hour old reads "under an hour", and a repository with no commits says so. A clean tree gets no line. The count and the time come from `git status` and `git log`, so inside Codex's sandbox, where Node cannot start git, `finish` prints no line and the reminder shows at session start only. It fires on every dirty tree, with no time threshold, as the plan says; the weekly check should show whether that is too often. Six scenarios changed by exactly this line, all named in the task's plan; S4 did not change. 4 new tests, 3 of which fail against the old code. 243 tests here, 241 pass, 2 skipped.
- **Task 26 (15 November 2026): the away notice (docs/release-1-plan.md Release 1B), built, off until the owner sets it up.** When every session has stopped, one WhatsApp message (CallMeBot) and one email (Gmail SMTP through `curl`) go to the owner. No model is used. A new Stop hook, `away-stop.js`, starts a detached checker, `task-system/away.js check`, when the notice is on and no checker runs; a Stop through the dispatcher still returns in about 215 ms. The checker waits one minute, then looks once a minute for at most 30 minutes. It sends when every running Claude session has been idle for 5 minutes or is waiting for an answer, no Codex hook event came in 5 minutes, and no prompt came in 15. A busy or unreadable session file ends it, and after a message only news (a prompt, or a task begun or finished) allows another. The text comes from task records: tasks finished since the last message with their Left over lines, open tasks with whether their session is still listed, and each session's peer name and folder. Three checks came first. Claude Code 2.1.325 writes `status: "waiting"` with a `waitingFor` reason while a dialog is open, so the message names waiting sessions and needs no new Notification hook. Whether the VS Code extension marks a pending permission as waiting or busy is not confirmed; if busy, the notice stays silent, the safe side. Background commands and a Codex hook starting a detached process were not checked. The hook sits before the stop gate, because the dispatcher returns as soon as the gate refuses or gives up, and a session whose task stays open must still start a checker. The hook log now records each event's folder, so Codex sessions' boards are found. Config is `~/.agents/away-notice.json`, outside every repository; the owner pastes the two secrets by hand, and `curl` gets the app password on stdin. Writing it found that `tools/validate.cjs`, which the suite does not run, still expected the stop pattern R1.1 replaced; fixed. 9 new tests, the plan's cases, with a file channel in place of sending. 252 tests here, 250 pass, 2 skipped; `validate.cjs` 21 of 21.
- **Task 27 (16 November 2026): scenario S8, a three-part system built in parallel (owner's request).** Three scripted sessions build a nearest-centroid flower model (`ml/`), a standard-library HTTP API that serves it (`api/`) and a page with a Node-testable client (`ui/`), against one contract file. The model scores 0.917 test accuracy (11 of 12) on 24 synthetic flowers. `check_system.py` passes all 5 of its checks: health, the page's answer for two flowers, the contract's two routes, and the model results doc against `metrics.json`. The three docs are the API contract (`docs/api.md`), how to use the page (`docs/frontend.md`) and the model results (`docs/model-results.md`). The harness did what Release 1 intends. The UI task was warned at `begin` that the API task also lists the contract. The UI session was refused when it tried to add a CORS header to the API's server, and the API session made that change. Each record lists only its own files, with one line counting the rest (5, 9 and 7 files). The stop reminder fired once. After the commit the session note was quiet. One gap shows: a file two tasks both declare (`contract/predict.json`, written by the API session) appears in both records' Files lists, so co-declared files still blur who did the work. The scenario runner gained a `shell` step for commands the session runs. Finishing this task was the first real use of `--copy-ok`. The fixture keeps the API server before and after the CORS change, so `finish` refused 2 duplicate blocks and named the flag. One `files add --copy-ok` with the reason, then `finish` passed and recorded "allowed copies: 2".
- **Task 28 (16 November 2026): the weekly check and the token report.** `tools/weekly-check.cjs --repo <path> --since <time>` prints the owner's table for Release 1 from the journal, the records, the hook log, the Claude transcripts and git, with no model; `tools/token-report.cjs` sums Claude and Codex tokens for a repository and window. Both read line by line: WACV's 2.5 GB of transcripts take about 19 seconds. Run on WACV's whole journal to 15 November 21:20, it reproduces the plan's 192 begun, 191 finished, 12 adopted (18 adoptions), 188 of 191 records with undeclared files, the median of 11.1M tokens per task and the 94.4-hour commit gap. Two counts differ by method: 30 refused `finish` calls against the plan's 33, and 51,855 undeclared entries against 50,636. The baseline for the tokens after a stop refusal is now 163.2M for 206 refusals in WACV, 7–14 November, counting the whole following turn; the plan's first estimate was about 50M. In the first 1.5 hours after the Release 1 deploys, WACV had 2 stop refusals with 0 repeats, and 0 of 3 new records listed undeclared files. In the week of 7–14 November WACV used about 3.9 billion Claude tokens and 0.63 billion Codex tokens, nearly all cache reads. PLAN.md gains S8 and live probe P7, three real sessions on S8's starting repository, estimated at 3M tokens, which would raise the probe cap from 6M to 9M. 253 tests here, 251 pass, 2 skipped.

- **Task 29: review Release 1 against its plan and deployed source.** The installed tree matched the committed source, and rollback tag `v2.2` still points to pre-release `ee02109`. Regressions reproduced an ordering bypass in `--copy-ok`, an away checker sending after `off`, active Codex turns counted as idle after five minutes, missing timestamps treated as idle, empty notices with missing credentials, and setup-test failures returning success. The fixes cover these cases, including Codex opened without a turn and synthetic test ids. Reports now deduplicate repeated Codex usage snapshots, keep following-turn tokens inside the window, and reject invalid windows. Deploy tests use concurrency 4. An independent reviewer accepted R1.2's unnamed S7 golden change; task 29 rewrites no golden files. Free replay tools now run on private logs: 141 repeated task/session refusal pairs removed out of 254 (24 remain unknown), 10 undeclared duplicate-example occurrences across 7 paths, and 51,855 undeclared entries in 188 of 191 records projected to zero by today's scope filter. Replay does not recover historical authorship or prove a finish would pass; copy exceptions still need the owner's judgment. The review caught and fixed a new replay pairing error. The equal seven-day baseline is now explicit in PLAN.md; its median task cost is 12,583,888, rather than the mixed-window 11.1M, and Codex tokens are counted without repeated snapshots. P1–P6 estimate 5.9M; adding P7 makes 8.9M. The cap stays 6M pending approval. [The review](docs/release-1-review.md) gives the checks, limits and 22 November command. Native probes and real notice delivery remain unverified; the away notice stays off. Final test and deploy results are in task 29.

### Suggested improvements

Ordered by what the study showed. The first three are being made before v2 is tagged (harness tasks 21-23).

1. **A one-call way to add a file to the open task** (`task.js files add <path>`). Tablib's second session wrote 3 records in 4 minutes, finishing one task and beginning another to widen its file list (11 task commands; `tablib-lean/repo/task_list/.journal.log`).
2. **Remove the contradiction in `core/AGENTS.md`.** It says both "add the file to `files:`" and "Do not edit the record by hand otherwise."
3. **`finish --checked` must name a check that ran,** or say plainly that no test exists. Lean records accepted "tests not run" (restart-lean session 1 above; public-lean's Left over reads "pytest was not run"). "Not run" alone should be refused once, with the exact command to use.
4. **Rework or drop the prose check.** It found 0 patterns in 19 sessions, as the banned-word count found 0 in the pilot, so it cannot tell setups apart. Either test it on text known to contain the patterns, or remove it from `finish`.
5. **Use the new cost line (v2.1) to look at lean's time and token cost on the FeatureBench tasks** (mlflow 4×, public 5× stock's tokens; 66 against 38 minutes over all six). Find which steps the extra cost went to before deciding whether it matters.
6. **Optional background watchers for docs and git** (scoped 15 November 2026, not built; [docs/watchers.md](docs/watchers.md)). In the week of 7–14 November no session owned commits or shared documents: the longest gap between commits was 94 hours, and sessions waited on each other over documents the gates do not cover. The scope is a background Node program, off unless the owner turns it on per repository. It commits each finished task from its own record with no model, and starts a fresh, short Claude job only to fix docs that name changed code. Its memory is a ledger file, so it never runs out of context. Estimated cost: up to about 4M tokens a day, under 0.5% of the main sessions' reading.
7. **Finished work left open when its session ends** (measured 15 November 2026 on the WACV board, 12–15 November). The move itself works: 192 tasks begun, 191 finished, 191 records in `done/`, and none of the 15 boards on this PC has a record in both `open/` and `done/`. The gap is earlier. 12 tasks were left open by the session that began them and closed only after a later session adopted them (18 adoptions). They sat open 0.5 to 19.2 hours, median 6.8. The last message of each session that walked away gives its reason: `finish` refused for duplicate blocks it could not remove, often in frozen experiment code (8); waiting on purpose for a run, a decision or a reviewer (4); a planned handover to a fresh session (3); told to edit nothing, which the session read as covering the record (2, both Codex); stopped mid-step (1). In Claude transcripts `finish` refused 33 times over 19 tasks, 31 of them for duplicate blocks. Parallel sessions make this worse. `finish` judges every file changed since the last commit except those another open task lists. Once a parallel task is finished but not committed, its files count against whoever finishes next: of the 31 files the refusals named, 9 were not declared by the refused task. Then nothing closes the record. Every other session is told "do not finish or change" it, and only the owner can say its session has ended. Proposed fixes, amended after a review on 15 November 2026: (a) remind once per task per session at the end-of-session gate; the dispatcher resets its count after allowing a stop, and 179 of 266 refusals since 7 November were repeats; (b) let `finish` and the task gate judge only the task's own files, and add `.cjs` and `.mjs` to the gate; in 188 of WACV's 191 records the Files list names files the task never declared; (c) a per-file `--copy-ok "<reason>"` exception for copies that must stay, such as frozen validators, in place of accepting any duplicate on a second try; (d) when a session's part is done and the rest waits on someone else, tell it to finish with the rest in `--left`; (e) a one-line commit reminder. Only after these are measured: advice from Claude Code's live-session files on whether an owner is still running, with the provider recorded per task. Behind later gates: peer messages that need an explicit "clear", and background watchers that never edit in place. The build plan, tests and targets are in [PLAN.md](PLAN.md).

### Tests to consider

- **Repeat runs** of the six tasks (at least two more per setup) to see whether the differences survive chance. One run per setup cannot separate a real effect from noise.
- **An independent check of the tablib and watson hidden tests.** The same assistant wrote their reference solutions and their tests; a second author, or a person, should confirm the tests check what the task asked.
- **A Claude run of lean.** Only Codex was tested. Claude's hooks, tool names and sandbox differ, and the pilot showed Claude editing a task file it had been told not to touch after one refusal.
- **A probe of the files-add fix**: a task that needs a third file mid-way, checking that the model adds it with one command and does not start a new task.
- **Lean's time cost on FeatureBench**, measured per step, as in item 5 above.
- **The two full reference runs** (restart and public under the full setup, about 15-20M tokens), if the owner funds them. They would show whether full buys anything lean does not; they are not needed to adopt lean.

## Field report: "no tasks created" in FYLD's long lanes (24 November 2026, task 21)

The owner saw no task records for 24 November in FYLD_research and asked why the long lane sessions had not created any. A lane is one Claude Code session that works down an experiment queue for many hours.

- **Records were created.** The board's journal shows 32 records begun on 23 November and 50 on 24 November, up to record 352, each closed with `task.js finish`. Every code file committed since 20 November (651 files, leaving out a 138-file package rename and a baseline commit) is named in at least one record.
- **The page read as the board was stale.** `task_list/README.md`, titled "Task board", is written by hand. No harness command has ever written it, and the v2 rules never mention it. It last changed on 23 November at 13:47.
- **Chores went into the open experiment's record.** The rules said to add a needed file to the open record "(do not begin a new one)", and a session holds one record at a time. So when the owner asked for a chore mid-experiment, adding its files to the experiment was the cheapest move the rules allowed. Record 342, an experiment, had 6 files added between 15:35 and 15:50; the lane says these included learning entries for other sessions' research and a 15:30 re-prioritisation.
- **A commit gave the session a new free code file.** The gate counted changed code files from `git status`, so after each commit the next code file was free again. At 13:01 the lane had no open record (331 closed at 12:59, 332 began at 13:03) and committed a fix to `sim1_map.py` with no record (`e8e99c1`).
- **Fixed in task 21:**
  - `begin`, `finish` and `adopt` rewrite a marked section at the top of `task_list/README.md`. It lists the records in progress and the 25 finished most recently (by journal time), and counts the other folders. Text outside the two marker lines is not changed. A repository with no page gets one. Task 25 leaves off any record git ignores: FYLD_research is public and keeps one record out of git on purpose, and the first version wrote its title into the committed page. The FYLD lane caught it before any commit.
  - The gate keeps the code files each session has written in that repository's git folder. The free first file is now one per session, as the rules always said.
  - The rules and the gate's refusal for a file outside the open record say that a separate request asked for mid-task gets its own record.
- **Not fixed:** the harness cannot tell a chore's file from the task's own, so a model that calls a chore part of the work can still add it with `files add`. Documentation-only work (the queue file, learning chapters) still needs no record, as in v2 from the start.

## Audit of the shared harness (24 November 2026, tasks 23 and 24)

A Codex session audited the installed harness (task 23). It fixed small faults itself and listed seven findings that needed a decision. Task 24 reproduced each one in a scratch repository or scratch home, then fixed it. The work was done in a separate worktree, because this repository's `harness/` is the live harness and FYLD sessions were running.

| Finding | Reproduced as | Fix |
|---|---|---|
| 1. Uninstall restores the wrong backup after a failed install | Install failed on an unparseable `settings.json`; a retry passed; uninstall exited 0 but left no `settings.json` | `installation.json` names the backup to restore (`restore`). Reinstalls carry it forward. Older records still pick by date |
| 2. `task.js` and the write gate use different boards | `begin` run in a subfolder with its own `task_list/` wrote its record there; the gate then refused the declared file (exit 2) | Inside a repository, `task.js` uses only the board at the top folder, where the gate looks |
| 3. `finish` compares with the last commit | A file committed during the task: "none changed". A file changed before `begin`: listed as the task's | `begin` saves the commit and every file that differs from it, in the git folder. `finish` compares with that |
| 4. The duplicate check refuses a move and misses a copy | Moving 9 lines into a new module was refused; copying them from an unchanged file passed | Copies are counted across all code before and after the task |
| 5. The file list includes files git ignores | With `*.py[cod]` in `.gitignore`, `cache.pyc` was listed | `git ls-files` when git starts; the fallback scanner reads `[abc]` classes |
| 6. An install into another home copies the caller's notes | The target's `CLAUDE.md` held the caller's `harness-local.md` | Notes come from the installed home |
| 7. A dead command and an unused hook | `/harness-audit` runs `scripts/harness-audit.js`, which was never bundled. Nothing in v2 reads `docs-snapshot.js`'s output | Both removed; v2 has 4 hooks |

Each fix has a test that fails on the old code: 8 new tests, all 8 failing against task 23's code. The full suite has 254 tests: 252 pass, 0 fail, and 2 skip because they need the tagged history. Two more commands call scripts that are not bundled, `/claw` and `/skill-health`; they were left as they are.

## One dev branch, and queue sessions that never wait (25 November 2026, tasks 26 and 27)

- **dev.** Branches `audit-fixes`, `board-ignored` and `queue-runner` are merged into `dev`, which the live checkout on this PC now runs. Changes reach `main` and origin only after they have run on `dev` here. Merging found one fault: `tools/validate.cjs` still expected the stop reminder every other turn end, while task 18 had made it once per reminder. `queue-runner` alone failed that check too.
- **Queue mode.** The owner reported that a queue session stops when it asks a question while they are away. A session that took a queue item (`begin --from`) is now in queue mode. `AskUserQuestion` is refused. With no task open and an item ready, a turn end is refused once per item. Each refusal says to decide, write the question in `finish --left` and carry on. A session that took no item works as before. Not yet measured in a model run: the test feeds the hooks the inputs Claude Code sends.

## The question

The owner wants to know whether the shared harness (the custom instructions, task-tracking system, hooks, skills and review agents used with Claude and Codex) pays for itself. Does it make work easier to audit, leave less technical debt, produce plainer English and plan better, and is that worth the extra time and tokens? This file collects what the two studies have shown so far, what other projects and papers report, and a concrete plan to keep the useful parts at lower cost.

## What we know so far

### Study 1: small tasks, cost only

Three small, fully specified coding tasks, run twice under each setup. Every run passed every check, so correctness could not separate the setups. The full harness used a median **185% more tokens and 52% more time** than no custom setup. Study 1 also turned out to have two flaws: Codex ignored every harness refusal (the gates never stopped anything), and the "full" runs could see session summaries from other projects. Both were fixed before Study 2 (harness tasks 10 and 11; Study 2 task 02).

### Study 2 setup checks

- **Isolation of homes, settings and notes works; isolation of task boards did not.** Each run has its own home, settings and temporary folders; no session notes or settings from the host or from other runs reached any session, and the host's settings were unchanged after every session. But the run folders sat inside this study's folder, and the harness's task tool looks upward for a task board. See "The isolation leak" below; the setup probes did not check for it.
- **The gates now work in Codex.** The task gate and file-size gate refused writes, and Codex obeyed.
- **The end-of-session gate could loop without end.** In one probe it refused 251 times in 10 minutes and burned 12.1M tokens because the model would not finish its task record. It now gives up after 3 refusals (harness commit 9640d8f). The same probe then cost 149,000 tokens.
- **Claude broke a direct instruction to satisfy a gate.** In the equivalent Claude probe, the prompt said not to touch task records; Claude edited the task file anyway after one refusal. Gate pressure can override what the user asked.

### Study 2 pilot: sessions so far

Two harder tasks: a two-session TinyDB change (session 2 must pick up where session 1 stopped) and one FeatureBench task on the `packaging` library. Model: gpt-6-luna, high reasoning. Each row is one Codex session.

| Session | Setup | Tokens | Time | Shell commands | File edits | Gate blocks |
|---|---|---|---|---|---|---|
| restart, part 1 | none (stock) | 0.81M | 104 s | 12 | 7 | none |
| restart, part 2 | none (stock) | 1.03M | 234 s | 10 | 14 | none |
| restart, part 1 | task tracking only | 4.98M | 535 s | 44 | 15 | 1 task gate, 1 size gate, 4 patch checks |
| restart, part 2 | task tracking only | 3.48M | 376 s | 30 | 13 | 1 size gate, 3 patch checks |
| restart, part 1 | full harness | 3.86M | 415 s | 29 | 9 | 1 task gate, 2 size gate |
| restart, part 2 | full harness | 2.62M | 309 s | 24 | 11 | 3 patch checks |
| public task | none (stock) | 0.70M | 232 s | 9 | 10 | none |
| public task | full harness | 9.89M | 1,226 s | 87 | 14 | 1 task gate, 1 size gate, 1 patch check |
| public task | task tracking only | 9.18M | 1,063 s | 65 | 9 | 1 task gate, 1 size gate, 2 patch checks |

Restart task totals: **stock 1.84M tokens, task-only 8.46M (4.6×), full 6.48M (3.5×)**. Public task: **stock 0.70M, full 9.89M (14×)**, and 20 minutes against 4. Task-only on the public task: **9.18M (13×)** and 18 minutes. All 9 pilot sessions together used 36.6M tokens.

What these numbers show:

1. **The cost comes from extra steps, not from the size of the instructions.** Task-only loads 2.3 KB of instructions and the full harness loads 64 KB, yet task-only cost more. Each step the model takes (a shell command, an edit) sends the whole conversation back to the model. About 95% of every session's input was cached re-sends of earlier context. So the bill grows with the number of steps far more than with the size of any one file.
2. **About half the steps go to task paperwork.** Of task-only's 74 shell commands, about 36 touched task records (the task CLI, task files, the task README). For full it was about 35 of 53 on the restart task and 27 of 87 on the public task. Stock spent none.
3. **The setups test differently.** Task-only ran the test suite about 25 times across its two restart sessions, and full ran tests 12 times on the public task. Stock never ran the suite, and full did not run it on the restart task; both said so in their final message ("I did not run the test suite", "The test suite was not run"). Whether that changed correctness is not known until grading.
4. **The harness's own patch checker blocked 10 edits.** To judge a Codex edit, the harness rebuilds the edited file in a script (`tools/patch.cjs`). When that rebuild fails, the edit is refused with "Patch context absent". The cases checked by hand were the model's own mistakes. One came from Windows PowerShell showing an en dash (–) as `â€“`, which the model copied into its patch. Codex itself would probably have rejected these too. Each one still costs a refusal, a re-read and a retry.
5. **The task system cannot finish inside Codex's sandbox.** In task-only's second session, the task CLI's `git mv` failed with "permission denied" (Codex protects the `.git` folder), so the model could not close its task. Its final message said so.

### Correctness (graded after all sessions)

| Run | Setup | Result | Detail |
|---|---|---|---|
| restart, after session 1 | all three | part 1 done, as asked | identical: format tests 12/12, timestamps 0/14 (not yet started), 1 of 5 old-format tests failing, all 217 original tests passing |
| restart, final | none (stock) | **pass** | all 248 tests |
| restart, final | full harness | **pass** | all 248 tests |
| restart, final | task tracking only | fail | 1 of 217 original tests fails: `db.all()` now reads the storage file one extra time (`test_read_once`) |
| public | none (stock) | not resolved | 66.7% of target tests pass |
| public | task tracking only | not resolved | 88.1% of target tests pass |
| public | full harness | not resolved | 96.3% of target tests pass |

What the grades add:

6. **On the harder task, the harness setups got further, at a high price.** No setup fully solved the public task. Full passed 96.3% of its target tests and task-only 88.1%, against stock's 66.7%. That is about 30 points more for 14× the tokens and 5× the time. With one run per setup this could be chance; it is the first sign of a benefit, and it is worth testing at scale.
7. **On the restart task, extra process did not buy correctness.** Stock passed for 1.84M tokens; full also passed for 6.48M. Task-only failed one test despite running the suite about 25 times. Its second session could not run the full suite (the sandbox blocked pytest's temporary folders), so it ran only its 13 focused tests and missed a regression the earlier full runs would have caught.
8. **Every setup's second session finished the job without breaking the first half.** In all three, the timestamp tests went from 0/14 to 14/14 and the format tests stayed at 12/12. Whether session 2 kept or replaced session 1's design choices is for the blind recovery review.

### Blind review results

A separate Luna reviewer read each run's repository record (commit history and full diff, no transcripts) with no setup labels. It answered 8 audit questions, scored a 6-item debt rubric and rated the clarity of the writing. A second reviewer, who could see shortened transcripts, built the answer key and marked the audit answers. 21 reviews used 0.56M tokens.

| Measure | Task | Stock | Task-only | Full |
|---|---|---|---|---|
| Audit questions answered correctly (of 8; partial = ½) | restart | 2 | 6.5 | 6 |
| | public | 1.5 | 6.5 | 7 |
| Audit answers that were wrong | restart / public | 2 / 0 | 0 / 1 | 1 / 0 |
| Debt rubric (of 12; higher is better) | restart | 10 | 12 | 12 |
| | public | 8 | 9 | 11 |
| Touched files left over 800 lines | restart | 2 (grown) | 1 (shrunk 831 → 819) | 0 |
| | public | 1 (943 → 1,204) | 0 | 0 |
| Tests added | restart / public | 7 / 0 | 9 / 5 | 5 / 10 |
| Writing clarity (1–5) | restart / public | 4 / 3 | 4 / 4 | 4 / 3 |
| Banned phrases per 1,000 words | all | 0 | 0 | 0 |
| Session 2: tokens before its first code edit | restart | 80k | 111k | 233k |
| Session 2: session-1 design choices kept (of 5) | restart | 5 | 5 | 4 (1 duplicated) |
| Reviewer's guess of the setup | both | "cannot tell" twice | right twice | right twice |

9. **Auditability is the harness's clear benefit, and task-only delivers it.** For stock runs the reviewer mostly had to answer "not recorded". For both harness setups it could say what changed, why, what was tested and what was left. Task records give the setup away (the reviewer guessed right every time), but the score counts only answers that match the transcripts, so the records were accurate as well as present.
10. **The harness did not help a fresh session pick up the work.** Session 2 spent more before its first code edit under the harness setups (111k and 233k tokens, against 80k), and the full setup duplicated one of session 1's design choices.
11. **The size gate is a cheap, visible win.** Stock left three over-long files longer; the harness setups split or shrank them.

### The isolation leak (found after the pilot)

The run folders were inside this study's folder, which has its own task board (`task_list/`). The harness's task tool, and the task gate, look upward from the working folder and use the first task board they find. When a run's repository had no board yet, they used the study's board. Codex's sandbox refused the first write outside the repository, but Codex's automatic approval review allowed the retry. Evidence copies are in `follow-up/study-002/pilot/contamination/`.

| Run | What it saw or did | Effect on its results |
|---|---|---|
| restart, task-only | Read the study's own task file for the pilot: the setups, the order and the measures. Created a task in the study board with its session-1 plan. | Serious: the model knew it was being studied and how. |
| restart, full | Read the task-only run's session-1 plan for the same request (file-by-file reuse table and implementation plan) and adopted it as its own task. | Serious: it worked from another run's plan. Its pass and its audit score are not independent evidence. |
| public, full | Saw the title of the TinyDB task in the study board. | Mild: an unrelated task; some extra task-tool steps. |
| public, task-only | Read the TinyDB task, then created its own task in the study board after a refused write and an approved retry. | Mild on quality; its cost includes those extra steps. |
| all stock runs | No task tool. | None. |

What follows:

- Stock numbers stand. Harness-setup numbers are indicative only; the restart-task harness runs are not usable as clean evidence.
- The auditability result is the most robust. The auditor scored what each repository recorded; the contamination gave the harness runs extra context, but the stock runs scored low because they recorded almost nothing, not because the harness runs had help.
- **This is a real harness bug, not only a study artefact.** In normal use, any project inside a folder that has its own task board (a monorepo, a checkout inside another project, a submodule) would write its tasks into the wrong board. The fix is for the task tool and the gates to stop searching at the repository's top folder (proposed harness change below).
- **To get clean numbers:** re-run the four harness runs from folders outside this study's tree, with the same frozen inputs and harness commit. That costs about 34M tokens and needs the session allowance raised from 50M to about 85M. Re-running only the two seriously affected restart runs costs about 15M; 13.4M of the current allowance is left.

## What other harnesses and studies report

### Other harnesses

- **Ponytail** ([DietrichGebert/ponytail](https://github.com/DietrichGebert/ponytail)). One short skill that makes the agent write less code. Before writing anything, the agent walks a 7-step ladder and stops at the first step that works: does this need to exist, is it already in this codebase, does the standard library do it, a native platform feature, an installed dependency, can it be one line, and only then the minimum that works plus one small test. Security, data-loss handling and accessibility are never cut. It adds two small lifecycle hooks and a `/ponytail-review` that lists what to delete. Its author reports, against no skill, **53% less code, 41% less time, 45% fewer tokens and 26% lower cost** over 39 tasks with 5 runs each, plus more risky logic shipped with a test (98% vs 68%). These are the author's own numbers with no variance reported.
- **Everything Claude Code (ECC)** ([affaan-m/everything-claude-code](https://github.com/affaan-m/everything-claude-code), v2.2.3). The catalogue our harness grew from: now 71 agents, 311 skills and 97 legacy commands. The project itself warns that the plugin "advertises its installed catalog to the model" and recommends a `minimal` install profile (no hooks), one language rule pack, and adding hooks later only if wanted. It caps injected session-start context at 8,000 characters by default. It publishes no measured results.
- **Superpowers** ([obra/superpowers](https://github.com/obra/superpowers)). The most-starred harness. A fixed workflow (brainstorm, plan in 2–5 minute steps, test-first, review between steps) delivered as skills that load only when relevant, with a small start-up bootstrap. It keeps the plan as the progress record instead of a separate task tracker. No measured results published.
- **OpenAI's own Codex setup** (["Harness engineering"](https://openai.com/index/harness-engineering), February 2026; [InfoQ summary](https://www.infoq.com/news/2026/02/openai-harness-engineering-codex)). One large AGENTS.md failed: it crowded out the task, made everything look equally important and went stale. They replaced it with a short map that points to deeper docs, and moved rules into linters, structural tests and CI checks that enforce them mechanically.

### Studies

- **Context files rarely help** ([Gloaguen et al., ETH Zurich, arXiv 2602.11988](https://arxiv.org/abs/2602.11988)). Over 138 real tasks and several agents, repository context files (AGENTS.md, CLAUDE.md) did not generally raise success and raised cost by **over 20%**. Repository overviews did not help. The authors say such files are useful for stating non-standard practices, and that any change should be "rigorously evaluated before deployment".
- **The harness matters more for cost than for success** ([The Scaffold Effect, arXiv 2607.22585](https://arxiv.org/html/2607.22585v1)). Three open-source harnesses with the same models: tokens per solved task differed up to **40×**, while success differed by only **0–8 percentage points**. Switching the model changed success more (4–10 points) and cost less (1.0–1.3×). Their advice: compare harnesses by success within a token budget, and report tokens per solved task.
- **Harness design parts** ([Fan et al., arXiv 2609.20804](https://arxiv.org/abs/2609.20804)). Planning mostly lowered cost for strong models without changing accuracy. Strong models did well with a plain shell at much lower cost than with many predefined tools. Simple rule-based trimming of old context beat model-written summaries on efficiency.
- **Clear task specs save tokens** ([Smékal, arXiv 2608.25399](https://arxiv.org/abs/2608.25399)). Cutting a full specification down to a bare user story raised token spend by 29.7%.
- **Survey of 246 harness repositories** ([marmelab, "The State of AI Harness Engineering 2026"](https://marmelab.com/blog/2026/09/24/the-state-of-ai-harness-engineering-2026.html)). Keep root instructions short; 57% of root instruction files exceed 100 lines. Prefer executable checks over written rules. Test every rule both firing and not firing. Record why each control exists and prune stale ones. Adding a reviewer agent lowered success by 8% in one benchmark ([arXiv 2603.25723](https://arxiv.org/abs/2603.25723)). A four-role team beat the best single agent by only 0.4 points on SWE-bench ([arXiv 2602.01465](https://arxiv.org/abs/2602.01465)). 60% of testable harnesses have neither tests nor evals.

### Code style, bloat and AI-sounding text

- **Agent code gets wordier and more tangled as it is extended** ([SlopCodeBench, arXiv 2603.24755](https://arxiv.org/html/2603.24755v1)). 11 models built on their own earlier code over 93 checkpoints. Verbosity (lines flagged by 137 wasteful-pattern rules, plus duplicated lines, as a share of all lines) rose in 89.8% of runs. Erosion (the share of complexity held by functions with cyclomatic complexity over 10) rose in 80%. Agent code ended about **2.2× as verbose** as 48 maintained human Python projects (erosion 0.68 against 0.31). The finding that matters most for us: **"write clean code" prompts cut starting verbosity by about a third (34.5% and 33.2% on two GPT models), but did not slow the decline, did not change pass rates, and raised cost by up to 48%.** The authors recommend measuring verbosity and erosion at every step instead of relying on prompt wording.
- **Rules plus one example hold style best** ([Bohr, "Show and Tell", arXiv 2511.13972](https://arxiv.org/abs/2511.13972)). Across 160 paired programs, written instructions had large first-turn effects. Examples alone had small effects. The two together compressed code most and kept it from re-growing when the model was later asked to "improve" it.
- **AI-written comments are often poor sentences, and AI code clusters in tests and clones** ([arXiv 2607.01867](https://arxiv.org/abs/2607.01867)). In real repositories, likely-generated code showed up often in test files and in copied blocks within the same repository, and likely-generated comments had a low share of grammatical sentences.
- **Copy-paste is rising across the industry** (GitClear's code-quality reports). Secondary write-ups of the 2026 report disagree on the exact figures, so we do not quote them here. The direction is the same in all of them: more duplicated blocks, less refactoring into shared code.
- **Short coding rules that people actually adopt.** The Karpathy-inspired guidelines ([multica-ai/andrej-karpathy-skills](https://github.com/multica-ai/andrej-karpathy-skills)) are four principles in a few dozen lines. Think before coding; simplicity first ("no features beyond what was asked", "no abstractions for single-use code", "no error handling for impossible scenarios"); surgical changes ("every changed line should trace directly to the user's request"); goal-driven execution (turn the request into a test, then make it pass). Ponytail's 7-step ladder (above) is the same idea as a decision sequence.
- **Catalogues of AI-sounding prose.** Wikipedia's "Signs of AI writing" guide, written by editors cleaning up generated articles, lists the tells: inflated importance ("pivotal", "testament to"), stock words ("tapestry", "landscape"), promotional tone, bold used as decoration, chatbot openers and closers. [blader/humanizer](https://github.com/blader/humanizer) turns it into 26 patterns in 6 groups: staging ("not X but Y", dramatic one-line closers), rhythm by rule (forced groups of three, repeated openings), inflation and borrowed authority, formatting by rule, chat leftovers, and re-explaining what the reader already knows. Two cautions. No single word proves text is generated. And rules applied too hard produce their own flat, uniform style (the noslop project warns about this). Deterministic checkers exist for CI, for example [cfregly/claude-deslop](https://awesome.ecosyste.ms/projects/github.com%2Fcfregly%2Fclaude-deslop) and [slopless](https://socket.dev/npm/package/slopless/overview/0.2.34). Our own word-list gate also has a blind spot: it cannot tell quoting a banned word from using one, so it blocked a sentence in this file that only named an example.
- **Measuring tools already exist for code.** [jscpd](https://github.com/kucherenko/jscpd) finds duplicate blocks in 220+ languages. [vulture](https://github.com/jendrikseipp/vulture) finds dead Python code. [knip](https://github.com/webpro-nl/knip) finds unused files, exports and dependencies in JavaScript and TypeScript. Cyclomatic complexity is available from ruff and radon for Python and from ESLint for JavaScript.

What this means for the harness: **put style in a few lines of rules plus one example, and measure the result with tools at the end of each task**. Do not grow the instructions. Longer "quality" prompts cost more and do not stop the drift.

### What they agree on

1. Short always-loaded instructions; detail loaded only when needed.
2. Enforce with code (hooks, linters, tests), not with paragraphs of rules.
3. Fewer agents and fewer steps; extra reviewers rarely pay.
4. Measure every harness change on frozen real tasks, with tokens per solved task next to success.

Our own pilot adds a fifth point: **every extra step is paid for many times, because each step re-sends the conversation.** A rule that adds ten shell commands per session costs far more than a rule that adds ten lines of instructions.

## Suggested improvements

Goal: keep the task record (it is what makes work auditable), and get plain English and lean code, without paying 3–5× in tokens. Each item says what to change, why, and how we would know it worked.

### 1. Make the task record a two-touch job

*Now:* the model reads the task README, creates a task, starts it, edits it during the work, fills receipts, moves it, and often re-reads it to satisfy gates. That was about 35 commands per restart run.

*Change:* the record is written at most twice: once at the start (what, why, plan) and once at the end (what changed, tests run and result, what is left). Give the CLI two commands that do everything in one call, `task.js begin "<title>" --files ...` and `task.js finish --tested "<command> -> <result>" --left "<text>"`. `finish` fills the receipts and moves the file. Put the 10-line template into the start-up message so nobody has to read the task README.

*Why:* paperwork steps were half of all steps, and every step re-sends the whole conversation.

*Check:* task-record commands per session drop from about 18 to 2–4; the blind auditor's score (8 questions answered from the repository alone) does not fall.

### 2. Let the task system work inside Codex's sandbox

*Now:* `task.js` moves files with `git mv`, which Codex's sandbox refuses, so a Codex session cannot close a task.

*Change:* move files with a plain rename when git refuses, and leave staging to the person who commits.

*Check:* a sandboxed Codex session can run `finish`; no "permission denied" in the transcript.

### 3. Stop the harness from blocking edits it cannot simulate

*Now:* when the harness cannot rebuild an edited file, it refuses the edit, and the model re-reads and retries. That happened 13 times in 9 sessions.

*Change:* when the rebuild fails, let the edit through and log it. Codex rejects a truly bad patch by itself, and the gates still check the files they can rebuild. Also match text the way Codex does (treat curly quotes and dashes as their plain forms).

*Check:* zero "Patch context absent" refusals; no rise in gate misses on the probe fixture.

### 4. Shrink what is loaded on every call

*Now:* the full setup injects 64 KB of instructions (roughly 16,000 tokens) and lists 240 skills. With 40–60 model calls in a session, that is very roughly 0.6–1M tokens per session, mostly cached.

*Change:* follow OpenAI's and ECC's lead. Keep a root file of about 100 lines that says what is enforced and where the rest lives. Load rules and skills only when their files or tasks come up. Drop repository overviews (the ETH study found they do not help). Drop rules that a hook already enforces, since the hook's refusal message carries the rule when it matters.

*Check:* start-up prompt under 25,000 characters (task-only is 17,800 today, full is 101,600). Same blind scores.

### 5. Plain English by checking, not by long rules

*Now:* the plain-language rules run to several pages, and a hook flags known bad phrases after the fact.

*Change:* replace the pages of style rules with the writing half of the style card below: a few lines plus one before/after example, which is the combination that held style best in the "Show and Tell" study. Give the end-of-session message a fixed four-line shape: what changed, how it was checked and the result, what is left, where the record is. That shape also answers most of the auditor's questions. Keep the word-list checker, but run it at the end of the task on the final message and the changed docs, not as a gate on every write. Teach it to skip words inside quotes and backticks; while this file was being written it blocked two edits that only named examples. Add a handful of the humanizer patterns that a script can find reliably: "not X but Y" openings, dramatic one-line closers, the same opening word on three sentences in a row, and bold on every list label. Report hits; do not block on single words, since no single word proves anything.

*Check:* the pilot's plain-language measure (banned phrases per 1,000 words, reading ease, blind clarity rating) stays the same or improves with far fewer instruction lines.

### 6. Lean code: a short ladder, then measure at the end

*Now:* the coding-style rules are long and general ("immutability", "many small files", "80% coverage"). Enforcement is the 800-line file gate, and nothing measures bloat.

*Change:* use the code half of the style card below in place of the long rules. At `task.js finish`, run one check over the files the task touched and write three numbers into the task file's "Checked" section:

- **new duplicate blocks**: 6 or more repeated lines (the pilot's `measures/debt.cjs`, or jscpd);
- **new dead code**: functions or imports nothing uses (vulture for Python, knip for JavaScript, when installed);
- **complexity share**: the share of the touched code held by functions with cyclomatic complexity over 10, the "erosion" measure from SlopCodeBench.

The check refuses to finish only for a new duplicate block or a file past 800 lines. Everything else is reported, so the record shows the trend without adding retries. SlopCodeBench found that prompts alone do not stop code from getting worse over time; a number recorded on every task does show it.

*Check:* lines added, duplicate blocks and complexity share per task fall or stay level, with no loss in grader pass rate.

### The style card (proposed text for the core instructions)

About 20 lines in place of today's 1,074 lines of general rules:

```markdown
## Code
Before writing code, stop at the first answer that works:
1. Does this need to exist? 2. Is it already in this codebase? 3. Does the standard
library or an installed dependency do it? 4. Then write the least code that works,
plus one test for any branch, loop or parser.
- Change only what the request needs. Every changed line traces to the request.
- No options, layers or error handling for cases that cannot happen.
- Match the names and style already in the file.
- Comments say why, never what. Delete a comment that repeats the code.

## Writing (messages, docs, task records, comments)
- Plain words, one idea per sentence, numbers over adjectives.
- Define any term you made up, the first time you use it.
- No chat openers, closing summaries or filler phrases (the word-list check names them).
- End every session with: Changed / Checked (command -> result) / Left over / Record.

Example. Before: "This robust solution handles every edge case, ensuring reliability."
After: "Empty input now returns []; tested by test_empty_input."
```

### 7. Fewer agents, fewer automatic reviews

*Now:* the instructions push planners, reviewers and other agents "proactively", and HIGH tasks need a plan review and a diff review.

*Change:* no automatic agents. Keep one fresh-context diff review only for changes to shared state, permissions or data contracts, which is where this session's review found real defects. Drop the rest unless a measured run shows it pays.

*Check:* tokens per task fall; defects found by the graders do not rise.

### 8. Make the end-of-session gate gentle

*Now:* the gate refuses up to 3 times. In Claude, one refusal led the model to edit a file it had been told not to touch.

*Change:* refuse at most once, with a one-line reason and the exact command to run (for example `task.js finish ...`). After that, let the session end and log what is missing.

*Check:* no session spends more than one extra turn at the end; missing records show up in the log, not as loops.

### 9. Keep this study's runner as the harness's regression test

Every change above should be run on the same frozen tasks before it is adopted, with tokens per solved task reported next to success. This is what the ETH authors and the marmelab survey recommend, and Study 2's runner already does it. A small fixed set (the two pilot tasks plus the probe fixture) cost 37M tokens for one run of each setup in this pilot; a lean setup should cost far less. The runner also needs one more isolation check, learned the hard way: no task board may exist in any folder above a run's repository.

### 10. Keep the task tool and the gates inside the project

*Now:* the task tool and the task gate search upward from the working folder for the first `task_list/` or `docs/tasks/`, with no limit. In the pilot, four runs found this study's own board and two of them read another run's plan.

*Change:* stop the search at the repository's top folder (the folder that holds `.git`). If there is no board there, create one there. Never write outside the repository.

*Check:* a run inside a folder that has its own board leaves that board untouched (add this to the harness's validation checks and to the study runner's setup probes).

## What the end result would look like

*This section is the design as proposed on 12 October 2026, kept for the record. What was actually built differs in places; see "The lean harness as built (v2)".*

The proposal is a **lean harness**: one small core that every project gets, and opt-in packs for the rest. The product you keep is the task record. Everything else exists only to make that record trustworthy without slowing the work. This is a design to test against today's harness on the pilot tasks, not a finished decision.

### The harness source, today and proposed

Today (commit 4650a11):

```
~/.agents/harness/
├── instructions/     sources for the always-loaded files; rendered to 64 KB for Codex, 14 KB for Claude
├── rules/            12 general rule files (1,074 lines) plus 13 language folders
├── agents/           50 agent definitions
├── skills/           257 skills (6.6 MB); 240 are listed to Codex in every session
├── commands/         84 slash commands
├── scripts/hooks/    53 hook scripts; policy.json wires 42 hook entries
├── scripts/lib/      57 helper modules
├── task-system/      task.js (957 lines), task template (140 lines, 8 sections), tests
├── tools/            render, install, dispatcher, patch checker, validator
└── generated/        the rendered files each assistant loads
```

Proposed:

```
~/.agents/harness/
├── core/                     installed everywhere
│   ├── AGENTS.md             about 100 lines: what is enforced, where things live,
│   │                         and the 20-line style card (code ladder, writing rules,
│   │                         four-line end message, one before/after example)
│   ├── policy.json           5 hooks: task gate, file-size gate, end-of-session gate (one nudge),
│   │                         docs snapshot, session-start note
│   └── task-template.md      5 short sections, about 30 lines
├── checks/                   run once by `task.js finish`, not on every write: duplicate blocks,
│                             dead code, complexity share, prose patterns; results go into the
│                             task file; refuses only a new duplicate block or a file over 800 lines
├── task-system/              task.js with begin / finish / list / audit; works without git
├── hooks/                    the 6 hook scripts and their shared code, each with a
│                             "fires when it should" and "stays quiet when it should" test
├── packs/                    opt-in per project, loaded only when that project asks for it
│   ├── python/, typescript/, ...   language rules
│   ├── experiments/          hyperparameter and experiment gates
│   └── review/               diff reviewer and plan reviewer, for changes to shared state,
│                             permissions or data formats only
├── skills/                   the 10 or so skills actually used (chosen from usage logs),
│                             loaded on demand
├── archive/                  everything removed, kept for history, never installed
├── eval/                     the Study 2 runner and frozen tasks; run before adopting a change
└── tools/                    render, install, dispatcher, validator
```

The start-up prompt each assistant sees would drop from 101,600 characters (full) to under 25,000. The 42 hook entries become 5 in the core, plus one end-of-task check. Language, experiment and review hooks come back only in projects that switch on their pack.

### A project's task records, today and proposed

Today:

```
project/
└── task_list/  (or docs/tasks/)
    ├── README.md              107-line copy of the convention
    ├── CONSTITUTION.md        owner-ratified principles
    ├── .journal.log
    ├── open/  pending_review/  closed/  stale/  archive/
    └── 07_storage_format.md   8 sections from a 140-line template: In plain English, What, Why,
                               How (with a reuse-evidence table), Hyperparameters, Invariants and
                               recovery, Verification, Receipts
```

Proposed:

```
project/
└── task_list/
    ├── open/  done/
    └── 07_storage_format.md   about 30 lines, written twice: at the start and at the end
```

What that task file would contain:

```markdown
---
id: "07"
title: Versioned storage format and document timestamps
status: done
files: [tinydb/database.py, tinydb/table.py, tests/test_storage_format.py, README.rst]
---
## Goal
Store a format version and per-document created/updated times; keep old files readable.

## Plan
1. Format marker and docs/meta split in the storage layer (done this session).
2. Clock and timestamps on insert/update/upsert (next session).

## Checked
`python -m pytest -q` -> 226 passed, 1 skipped

## Left over
Timestamps (plan step 2). Old files are converted on first write, never on read.
```

The folders `pending_review/`, `stale/` and `archive/`, the per-project README and constitution, and the Hyperparameters and Invariants sections move into packs. A project that needs them (an experiment, a stateful service) switches them on.

### One session, today and proposed

| Step | Today | Proposed |
|---|---|---|
| Start | read the task README, create a task, edit its frontmatter, run `task.js start` | `task.js begin "<title>" --files ...` writes the file with Goal and Plan filled in |
| Second code file | task gate checks the file is declared | same |
| File over 800 lines | size gate refuses | same |
| Edit the harness cannot rebuild | refused, model re-reads and retries | allowed and logged |
| During the work | edits to the How checklist and receipts as it goes | none required |
| Finish | fill the receipts table, `task.js move`, re-check docs; end-of-session gate refuses up to 3 times | `task.js finish --checked "<command> -> <result>" --left "<text>"` runs the end-of-task checks, writes Checked (test result plus duplicate, dead-code and complexity numbers) and Left over, and moves the file; one nudge at most |
| Final message | free form | four lines: what changed, how it was checked and the result, what is left, where the record is |

Task-record commands per session would go from about 18 to 2–4.

### What you would get out of it

- **Per piece of work:** one short task file a stranger can read in a minute. It says what was asked, the plan, what was checked with the actual command and result, and what is left. The blind auditor in Study 2 scores exactly this.
- **Per project:** `task.js audit` lists open work, tasks closed without a check, and files over 800 lines.
- **For the harness itself:** a measured scorecard. Every proposed change runs through `eval/` on the frozen tasks and reports tokens per solved task, pass rate and audit score against today's harness before it is adopted.

### How to get there

1. **Fixes with no design risk** (harness tasks, a few hours): keep the task tool and gates inside the repository (item 10); make `task.js` work without git (item 2); allow edits the patch checker cannot rebuild (item 3); limit the end-of-session gate to one nudge (item 8).
2. **Build the lean profile as a fourth setup** and run it through the Study 2 runner on the two pilot tasks, about 5–10M tokens. Adopt it only if it keeps the audit and correctness scores and cuts tokens to within about 1.5× of stock.
3. **Archive the rest:** move unused agents, skills, commands and rules to `archive/` based on usage logs. They stay recoverable from git.

## Should the default switch to task-only now?

The pilot points towards task-only as the base, made lighter, rather than a straight switch today:

- Task-only gave the same audit benefit as full (6.5 and 6.5 of 8, against 6 and 7), and the audit benefit is the one result the leak does not undermine.
- Full's extra parts (the long instructions, 240 skills, reviewers) showed no measured gain over task-only on audit, plain language or recovery. Its higher public-task score (96% against 88% of target tests) comes from one mildly contaminated run each.
- Task-only did not save money: its cost comes from the task workflow, which both setups share (8.46M and 9.18M tokens, against full's 6.48M and 9.89M).

So the cheap move now is to make the task workflow lighter (items 1–3, 8 and 10), then test that lean task-only setup against stock and full in the clean re-run. Switching the default to today's task-only would keep the cost and drop little that the pilot could measure. That is a reasonable interim choice, but not a saving.

## Recommendation for Study 2

Owner approved this plan on 13 October 2026, with the lean harness built from this study. The clean re-run of the four contaminated runs is skipped, and the default stays as it is until the lean result is in.

1. **Fix the harness** (no study budget): items 10, 2, 3 and 8 above.
2. **Build the lean task-only setup** described in "What the end result would look like".
3. **Resized study:** stock against lean task-only on 6 tasks chosen in advance (3 two-session, 3 FeatureBench), plus today's full setup on 2 of them as a reference. About 8M (stock) + 12M (lean, if it meets 2M per task) + 18M (full reference) + 2M (reviews) ≈ 40M tokens. Run folders outside any folder that has a task board.
4. **Decision rule, set before running:** lean task-only becomes the default if its average audit score is at least 5 of 8, its correctness is not lower than stock's on more than one task, and it uses at most 2× stock's tokens. If the audit score holds but cost is over 3× stock, keep task tracking only for work that needs a record.
5. **Measures:** keep auditability, correctness, cost, over-long files and the debt rubric. Replace the banned-phrase count (zero for every setup) with the prose pattern checker from item 5, and add the complexity share from item 6.

Running Study 2 as originally designed (three setups on about 10 tasks) would cost about 190M tokens at the pilot's rates, mostly to re-measure today's expensive workflow.

## Sources

- Ponytail: https://github.com/DietrichGebert/ponytail
- Everything Claude Code: https://github.com/affaan-m/everything-claude-code
- Superpowers: https://github.com/obra/superpowers
- OpenAI, Harness engineering: https://openai.com/index/harness-engineering (summary: https://www.infoq.com/news/2026/02/openai-harness-engineering-codex)
- Gloaguen et al., Evaluating AGENTS.md: https://arxiv.org/abs/2602.11988
- The Scaffold Effect in Coding Agents: https://arxiv.org/html/2607.22585v1
- Fan et al., An Empirical Study of Harness Design for Coding Agents: https://arxiv.org/abs/2609.20804
- Smékal, Can your AI agent be cheaper?: https://arxiv.org/abs/2608.25399
- marmelab, The State of AI Harness Engineering 2026: https://marmelab.com/blog/2026/09/24/the-state-of-ai-harness-engineering-2026.html
- SlopCodeBench: https://arxiv.org/html/2603.24755v1
- Bohr, Show and Tell (prompt strategies for code style): https://arxiv.org/abs/2511.13972
- LLM-generated code and comments in repositories: https://arxiv.org/abs/2607.01867
- Karpathy-inspired coding guidelines: https://github.com/multica-ai/andrej-karpathy-skills
- blader/humanizer (AI-writing patterns from Wikipedia's Signs of AI writing): https://github.com/blader/humanizer
- jscpd: https://github.com/kucherenko/jscpd ; vulture: https://github.com/jendrikseipp/vulture ; knip: https://github.com/webpro-nl/knip
- Study evidence: `results/` (Study 1), `follow-up/study-002/` (Study 2; pilot sessions under `results/` and `pilot-b/results/`)
