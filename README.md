# Task-record harness for Claude Code and Codex

This harness makes Claude Code and Codex write a short record of each piece of coding work, and holds them to two limits while they code. Someone who reads only your repository can then see what was asked, what changed and how it was checked.

This repository holds the harness (in [`harness/`](harness/)) and the studies that measured it.

## What it does

- Each piece of work gets a task record. The assistant runs `task.js begin` to write the Goal and Plan, then `task.js finish` to write Files, Checked and Left over. Records go in `task_list/` at the top of your repository, in `open/` and then `done/`. A one-file change needs no record.
- From the second code file in a session, an edit to a file the open task does not list is refused. No code file may grow past 800 lines.
- `finish` reports new duplicate blocks (6 or more repeated lines), complexity, dead code, and stock AI-sounding phrases in the record and changed docs. It refuses to finish only on a new duplicate block or on a file over 800 lines that grew.
- `finish` also records the task's minutes, its Claude tokens priced by kind, and the whole repository's structure before and after the task: file lengths, folder depth, repeated lines, imports between files and import cycles.
- `task.js report` adds these up for a repository, with what `finish` and the gates refused. See [Measure it on your own work](#measure-it-on-your-own-work).
- A new session is told about its open task, or what the last task left over. A session that ends with its task still open gets one reminder.
- Each record names the session that began it, so two sessions in one repository each work on their own task.
- `begin`, `finish` and `adopt` rewrite a list of records at the top of `task_list/README.md`, so the page people open stays current while parallel sessions work.
- A queue lets one long session work down a list of experiments while you are away. Once a session has taken a queue item, it is not allowed to stop and wait for your answer. See [Run an experiment queue](#run-an-experiment-queue).

A finished record, shortened (task 27 of the harness itself):

```markdown
---
id: "27"
title: Add an uninstaller
status: done
files:
  - tools/uninstall.cjs
  - task-system/tests/test_uninstall.js
---
## Goal
node tools/uninstall.cjs removes the install's links and puts back what the install replaced, deleting nothing

## Files
- task-system/tests/test_uninstall.js (+65 -0, 65 lines)
- tools/uninstall.cjs (+40 -0, 40 lines)

## Checked
- node --test task-system/tests/*.js -> 213 passed, 0 failed (2 new in test_uninstall.js)
- new duplicate blocks: 0
- prose patterns: 0 in 178 words
```

## How it works

One source folder serves both assistants. The installer links it into `~/.claude` and `~/.codex`, so a change to the folder reaches both on their next session.

| Part | Where | What it does |
|---|---|---|
| Instructions | `core/AGENTS.md` | 53 lines that every session loads: the rules above, the four task commands, and a short style card for code and writing. A machine's own notes follow them, from `~/.agents/harness-local.md` if that file exists |
| Hooks | `core/policy.json` | 5 hooks, all run through `tools/dispatch.cjs`: the task gate and the file-size gate run before each edit; a session-start note; a one-line end-of-session reminder; in queue mode only, a gate that refuses questions to the owner. Each hook run is logged in `state/hook-runs.jsonl` |
| Task commands | `task-system/task.js` | `begin`, `finish`, `files add` (add a file to the open task), `adopt` (take over a task a finished session left open), `next` and `queue` (the experiment queue) and `report` (for you, not the assistant) |
| End-of-task checks | `checks/` | Run once by `finish`, comparing the working tree with the checkout `begin` saved. `checks/structure.cjs` measures the whole repository's structure |
| Install and uninstall | `tools/install.cjs`, `tools/uninstall.cjs` | Build each assistant's instruction file and hook settings from `core/`, then link them in |

The gates watch the assistants' edit tools. A file written by a shell command is not checked.

## Why use it

The harness was measured with Codex (gpt-6-luna, high reasoning) on six coding tasks, one run each, against the same model with no harness (Study 2, 13 October 2026):

| Measure | No harness | Harness |
|---|---|---|
| Audit score: questions a blind reviewer could answer from the repository alone (of 8) | 3.6 | 5.9 |
| Tasks fully passed | 0 of 6 | 2 of 6 |
| New duplicate blocks | 5 | 0 |
| Changed files left over 800 lines | 7 | 3 |
| Tokens, all six tasks | 11.4M | 16.2M (1.42×) |
| Minutes, all six tasks | 38 | 66 |

On one task the harness did worse: it passed 44.9% of the target tests against 72.1%. With one run per task, any single difference could be chance. The reviewer could tell which runs used the harness, because the records give it away.

An earlier, larger version (v1: 64 KB of instructions and 42 hooks) was tested first, on three small tasks (Study 1). Every setup passed every graded check, and v1 used a median 185% more tokens than no harness. That result is why v2 is 53 lines of instructions and 4 hooks. A fifth hook, which applies only to queue sessions, came later.

Full results, methods and limits: [FINDINGS.md](FINDINGS.md).

## Install

You need:

- Windows, macOS or Linux. Every push runs the tests and a real install on all three ([`.github/workflows/harness.yml`](.github/workflows/harness.yml)).
- [Git](https://git-scm.com/downloads) and [Node.js](https://nodejs.org/) (tested on version 22).
- Python 3, optional. `finish` uses it to score the complexity of Python files exactly; without it the score is approximate. It looks for `python3`, then `python`.
- Claude Code, Codex, or both.

Clone onto the same drive (Windows) or filesystem (macOS, Linux) as your home folder. The installer hard-links two files, and hard links cannot cross drives. These commands work in PowerShell, bash and zsh:

```bash
git clone https://github.com/jkind9/TaskSystemAudabilityHarness.git "$HOME/TaskSystemAudabilityHarness"
cd "$HOME/TaskSystemAudabilityHarness/harness"
node tools/install.cjs
```

The installer prints one line of JSON that names the backup folder. It changes these files and folders:

- It links the `skills`, `agents`, `commands`, `scripts`, `task-system` and `output-styles` folders in `~/.claude` and `~/.codex` to the harness folder.
- It links `~/.claude/CLAUDE.md`, `~/.codex/AGENTS.md` and `~/.codex/hooks.json` to files it generates.
- In `~/.claude/settings.json` it sets the hooks and two environment keys. It also picks the plain-language output style if you have none set, and turns off the everything-claude-code plugin if it is on, because the harness already runs its hooks.
- It adds one line to `~/.codex/config.toml`.
- It moves or copies everything it replaces into `~/.agents/harness-backups/<time>/` first.

Then close and reopen Claude Code and Codex. On its next start, Codex may ask you to review the new hook definitions.

Keep the cloned folder where it is. The assistants load the harness from it, so moving or deleting it breaks them. Uninstall first.

**Check it worked**, from the same folder:

```bash
node tools/validate.cjs
```

It ends with a line containing `"status":"pass"`.

**Notes for one machine.** Put notes that only fit one machine, such as where your harness repository is or which video encoder works there, in `~/.agents/harness-local.md`. Every session on that machine loads them after the harness instructions, under "Notes for this machine". The file is not part of the harness, so no other machine gets them, and a reinstall keeps them. Run `node tools/render.cjs` after changing it, or start a new session.

**Update** to a newer version:

```bash
cd "$HOME/TaskSystemAudabilityHarness/harness"
git pull
node tools/install.cjs
```

## Uninstall

```bash
cd "$HOME/TaskSystemAudabilityHarness/harness"
node tools/uninstall.cjs
```

The uninstaller deletes nothing:

- It removes the links the installer made.
- It moves the files the harness wrote, such as `settings.json` and `config.toml`, into `~/.agents/harness-backups/<time>-uninstall/`. Copy back from there any setting you added while the harness was installed.
- It puts back what the first install replaced.
- It runs once per install. A second run stops with "nothing to undo".

Close and reopen Claude Code and Codex. You can then delete the cloned folder. Codex command approvals made while the harness was installed are in `harness/rules/default.rules`, if you want to keep them.

## Measure it on your own work

From any repository with task records:

```bash
node "$HOME/.claude/task-system/task.js" report               # the last 30 days
node "$HOME/.claude/task-system/task.js" report --days 0      # everything
node "$HOME/.claude/task-system/task.js" report --history     # adds one structure measure per week, from git
```

`--json` prints the same numbers as JSON. The report reads only what is already on disk: the finished records, the board's journal, the harness's hook log and the harness folders. Sessions are not told about it, so it costs no tokens. It shows:

- **Tasks:** minutes, and Claude tokens priced as input tokens. A cache read costs a tenth of an input token, a cache write 1.25 or 2 times one, and an output token 5 times one. Raw counts mislead, because a long session is mostly cheap cache reads. A record written before pricing is priced again from Claude's transcripts, while they are still on the machine.
- **Refusals:** how often `finish` refused before accepting the work, and what the task gate, file-size gate and end-of-session reminder refused, with how many refused sessions then began a task.
- **Structure:** the repository now, and how the recorded tasks changed it. The measures are code files, lines, median and 90th-percentile file length, files over 400 and 800 lines, deepest folder level, lines in repeated 6-line blocks, imports between files and import cycles.
- **Start-up text:** the size of the instructions and of the skill, command and agent listings every Claude session starts with.

Limits: Codex keeps no transcript Node can read, so Codex tokens are not counted. Imports are found with patterns: relative JS and TS imports, and Python imports of files in the repository. An import built at run time is not seen. The report compares your tasks over time; it has no run without the harness to compare against. Study 2 in [FINDINGS.md](FINDINGS.md) has that.

### Planned: a report file that updates itself

Not built yet. Today the report runs only when someone calls it. The board page (the record list in `task_list/README.md`) is the part of a documentation watcher built so far. A documentation watcher here means something that keeps a repository's docs current while other sessions work. The board page has no background job: `task.js` rewrites it inside `begin`, `finish` and `adopt`. The report file would follow the same rules:

1. **Its own file.** `task.js finish` writes the report to `task_list/REPORT.md` in each repository, and the README links to it once. Numbers kept inside a README would clash when parallel sessions edit it, and the harness should not edit a project's README.
2. **A script writes it, not a Claude session.** The numbers already come from `report.js`. A session would spend tokens copying them and could copy them wrong. A documentation watcher should link to the file, not restate it.
3. **Prices are kept in the file.** In a repository with 44 finished tasks, the report took 26.5 seconds on 20 November 2026. Timed separately, pricing old tasks from Claude's transcripts took 23.9 seconds, reading the code files 4.8 and the structure measure 0.15. Once the file holds each task's price, each transcript is read once, ever. `finish` already reads the code files for its own checks, so if the report reuses that read, `finish` slows by about the structure measure plus writing the file. The kept prices also outlive the transcripts, which Claude Code deletes after 30 days by default.
4. **Committed, it shows the trend.** `git log -p task_list/REPORT.md` then shows tokens per task, code files, lines and import cycles over time.

## Run an experiment queue

A queue lets one long session work down a list of experiments while the owner is away. The owner steers it by message: new items, new rules, questions, or "sort the queue yourself".

The queue does the bookkeeping. Claude Code's own `/goal` keeps the session going: after each turn a small model checks the goal and, if it is not met, the session carries on. That also covers a turn that ends after the session answers one of the owner's questions.

**Start a lane** in the repository's main folder (not a worktree, or its tokens are not counted). Add the items, then type:

```
/goal Work through this repository's queue, one item at a time. Run node "$HOME/.claude/task-system/task.js" next and do what it says: begin --from the item, do the work, then finish with the verdict, the results file and a summary. Follow the owner's standing rules in task_list/queue/RULES.md. Commit after each item, with the task board files finish names. When I send a message, act on it and make the change last: task.js queue add for a new item (--rank 0 runs it next), task.js queue skip for an item I no longer want, a line in task_list/queue/RULES.md for a new rule. When I ask a question, answer it in a few lines, then carry on with the queue in the same turn. If a command is refused, run it once more as a single plain command (no cd or && chain); if it is refused again, note it and carry on with the rest. The goal is met when task.js next prints "No item is ready" with no proposal waiting, every owner message so far has been acted on, and every finished item is committed.
```

- **Items.** Each item is a file in `task_list/queue/`.
  - `task.js next` names the next ready item, with the two commands that run it.
  - `next --brief` prints a whole brief for a fresh subagent.
  - `begin --from <id>` opens the item.
  - `finish --verdict adopted|not-adopted|measured|inconclusive|failed --result <file> --summary "..."` closes it and appends one row to `task_list/results.jsonl`.
  - An item can wait on other items, or on the owner. `--waits-on E3` waits for E3 to finish, even as failed. `E3:result` needs a results file and a verdict other than failed. `E3:adopted` needs E3 adopted.
  - Only one session can take an item: `begin --from` claims it in one step. A task can close only its own item, and a retried `finish` adds no second results row.
  - `finish` names the board files this task wrote, to commit with the work. Other changed board files (another session's, or a rule or proposal change) are listed apart.
  - `task.js queue rank <id> <n>` moves an item. The lowest rank runs first, so 0 runs it next and 2.5 puts it between ranks 2 and 3.
- **Proposals from another session.** A research session working beside the lane adds items with `task.js queue add "<title>" --id <id> --proposed --goal "..." --plan "..."`. A proposed item does not run. `next`, `task.js queue` and the session page list it until the lane accepts it (`queue rank <id> <n>`) or rejects it (`queue skip <id> "<why>"`). So the lane keeps deciding what runs and in what order. The item records which session proposed it, and that session cannot accept it. `next --brief` gives no worker brief while a proposal waits. A research session needs little more than: "Propose each idea worth testing with `task.js queue add ... --proposed`. Do not run experiments, take queue items or commit; the queue session decides."
- **Rules and the live page.** The owner's standing rules live in `task_list/queue/RULES.md`, so they survive compaction and reach every worker. `task_list/SESSION.md` is a live session page written by `task.js` on every change, never by the model.
- **Measures.** Each item is measured like any task, and the numbers land in three places:
  - **Results row:** minutes, priced tokens, refusals before `finish` accepted it, files and lines changed, checks, and the structure change.
  - **Session page:** each item's minutes and tokens, with a running total.
  - **`task.js report`:** a Queue section with items by state and verdict, cost per item, items an hour, refusals and the structure change.
- **After a compaction,** the session-start note says where the queue stands and what to re-read.
- **Queue mode: no questions.** A session is in queue mode once it has taken an item with `begin --from` in this repository. Nobody is there to answer, so a question would stop the queue until the owner returns.
  - The `AskUserQuestion` tool is refused. The refusal says to decide (the safer choice when unsure) and write the question and the choice in `finish --left`. An item that cannot go on without the owner finishes as `inconclusive`, with the question in `--left`.
  - A turn that ends while an item is ready is refused once per item, with the same note and `task.js next`. The next stop is allowed, so a session the owner told to stop can still stop. This costs no model call. It is the fallback for a lane started without `/goal`.
  - A session that never took an item is not in queue mode, and works as before. A research session that only proposes items is not in queue mode, so it can still ask the owner questions.

Claude Haiku ran an 11-item queue in which the owner added an item, gave a new rule and cancelled an item mid-run:
- **Today's way** (a markdown queue file and a hand-kept status page) passed every check in 0 of 4 runs.
- **One session using these commands** passed every check in 5 of 5.
- **A dispatcher handing each item to a fresh subagent** passed every check in 4 of 5 runs, but used 27-96% more tokens at the context sizes tested.

The report, with timelines, example session pages and every number: [docs/study-3.md](docs/study-3.md).

### The board page and the queue with parallel sessions

Two pages are written by `task.js`, never by a session, so they stay current when several sessions share a machine:

- **Board page:** the section of `task_list/README.md` between the two `task.js board` marker lines. It lists the records in progress and the 25 most recently finished, from the record folders and the journal. Text outside the markers is kept. Records git ignores are left off.
- **Session page:** `task_list/SESSION.md`, rewritten from the queue's item files and `task_list/results.jsonl`.

They meet in two commands. `begin --from <id>` takes the item, writes the record and rewrites both pages. `finish --verdict` closes the item, adds its results row, rewrites both pages and names every board file to commit with the work. Each record and each taken item names its session, and a session holds one task at a time. So parallel sessions see only their own work.

| Part | Starts | Ends |
|---|---|---|
| Board page | The first `begin`, `finish` or `adopt` in a repository. A board with no page gets one | Never: every task command rewrites it |
| Queue | The owner adds items with `task.js queue add` and tells a session to work the queue | When no item is ready |
| Queue mode | The session's first `begin --from` | When the session ends |

Why they leave normal work alone:

- Nothing runs in the background. Each part runs inside a command a session already calls, or inside a hook that checks its condition first.
- The queue-mode checks compare the session's id with the `session:` field of the queue's items. A session that never ran `begin --from` passes as before. `test_lean_hooks.js` tests this: on the same board, a second session can still ask and stop.
- The stop reminder is capped. Each reminder text refuses once, then the stop is allowed (`tools/dispatch.cjs`).
- The full harness suite (266 tests) and `tools/validate.cjs` pass on branch `dev`.

### How context use is measured

- **Per task:** `finish` reads Claude's transcripts for the time between `begin` and `finish`. It counts only the sessions that began or adopted the task, subagents included. Tokens are priced as input tokens: input ×1, cache write ×1.25 or ×2, cache read ×0.1, output ×5.
- **Per queue item:** the same numbers go into the item's results row, and onto the session page with a running total.
- **Hook text:** the dispatcher logs the characters each hook call adds to the conversation (`contextChars` in `state/hook-runs.jsonl`). `task.js report` adds them up.
- **Start-up text:** `task.js report` measures the instructions and listings every session starts with.
- **Per step (Study 3 only, not installed):** `follow-up/study-003/e2e/context.cjs` reads one session's transcript. It reports the context re-sent at each model step (median and largest) and the number of compactions. FYLD's lane sessions re-sent a median of about 405k tokens per step; the Study 3 tests reached 113k.
- **Limits:** Codex sessions are not read. A session counts toward a repository only if it started there, so a session started in another worktree shows "none found".

## Change the harness

Skip this if you only use the harness.

Branches: every change, upgrade and skill merges into `dev` first. On the owner's PC the live harness runs `dev`, so it is tested there in real sessions. Only then does `dev` merge into `main` and get pushed to origin.

The hooks and task commands run from the folder the harness was installed from. An edit there changes every running session at once, before any test has run. So the copy you edit and the copy you install are kept apart:

- Edit only `harness/` in this repository, under a task record, and commit.
- Install from a separate git repository with the harness's history, usually `~/.agents/harness`. To make one, clone the bundle and install from the clone:

  ```bash
  git clone harness-history.bundle "$HOME/.agents/harness"
  cd "$HOME/.agents/harness"
  node tools/install.cjs
  ```

- Deploy each committed change with the deploy script, from this repository's top folder. Never edit the installed copy by hand.

  ```bash
  node tools/deploy-harness.cjs --check   # build and test only
  node tools/deploy-harness.cjs           # build, test, then deploy
  ```

The script finds the installed copy from the `~/.claude/task-system` link. It applies the change to a temporary clone of that copy and runs all the harness tests there. Only when they pass does it move the installed copy to the tested commit and rebuild the instructions. It refuses to run when either copy has uncommitted changes. It also refuses when the installed copy matches no commit here, which means someone edited it directly. If the harness was installed straight from this repository's `harness/` folder, every saved edit is already live, so the script refuses and says so; install from a separate copy first. After a deploy, commit the rewritten `harness-history.bundle` and push. `--live <folder>` names the installed copy instead.

Every push also runs [`.github/workflows/harness.yml`](.github/workflows/harness.yml) on Ubuntu, macOS and Windows: the harness tests, the version tests in a clone of `harness-history.bundle`, an install, validate and uninstall in a scratch home folder, and the deploy self-test.

Steps, and how to recover from a direct edit: [docs/maintenance.md](docs/maintenance.md).

## Repository layout

| Path | What it is |
|---|---|
| [`harness/`](harness/) | The harness. Every change is made here, then deployed. Its own [README](harness/README.md) has the change log |
| `harness-history.bundle` | The installed harness's git history, with tags `v1`, `v2` and `v2.1`. Rewritten by each deploy |
| [`tools/deploy-harness.cjs`](tools/deploy-harness.cjs) | Deploys committed changes from `harness/` to the installed copy; self-test in `tools/deploy-harness-selftest.cjs` |
| [`.github/workflows/harness.yml`](.github/workflows/harness.yml) | Tests and a scratch install on Ubuntu, macOS and Windows, on every push |
| [`FINDINGS.md`](FINDINGS.md) | Results, design decisions and what each release changed |
| [`docs/study-1.md`](docs/study-1.md) | Study 1: the v1 harness on three small tasks |
| [`docs/maintenance.md`](docs/maintenance.md) | Deploy steps, recovering from a direct edit of the installed copy, and installing an older version |
| [`follow-up/study-002/`](follow-up/study-002/) | Study 2 tools, protocols and measures |
| [`docs/study-3.md`](docs/study-3.md), [`follow-up/study-003/`](follow-up/study-003/), [`follow-up/study-004/`](follow-up/study-004/) | Studies 3 and 4: the experiment queue, unattended and steered by message |
| [`docs/study-5-plan.md`](docs/study-5-plan.md), [`docs/study-5.md`](docs/study-5.md), [`follow-up/study-005/`](follow-up/study-005/README.md) | Study 5: cheaper queue lanes and the session page; the plan with its checks, the report, and the tools and scores |
| [`PLAN.md`](PLAN.md) | The plan under review: fixes from the Study 5 review, one session page, and an orchestrator that hands each experiment to a fresh helper |
| [`docs/haiku-harness-benchmark.md`](docs/haiku-harness-benchmark.md) | A proposed stock-against-harness benchmark on Haiku (25 November 2026), not adopted |
| `archives/`, `experiments/`, the rest of `tools/`, `protocol.json` | Study 1 tools and inputs |
| `task_list/` | This study's own task records |

Run folders, frozen task inputs and the blind-review keys are not tracked, because they are large or private. See `.gitignore`.
