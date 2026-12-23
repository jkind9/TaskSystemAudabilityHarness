<p align="center">
  <img src="docs/assets/harness-cover.png" alt="A purple octopus in glasses stamps a task card with a red check and holds a steaming mug." width="100%">
</p>

<a name="task-record-harness-for-claude-code-and-codex"></a>
<h1 align="center">Task-record harness <br><sub>for Claude Code and Codex</sub></h1>

<p align="center"><strong>The harness gives Claude Code and Codex the same working rules.</strong></p>

For a coding task, it saves the goal, changes and test results in your repository. For a queue, it also saves the order of work and gives you a live page where you can follow each result.

**candidate | Under evaluation** · [Published main](https://github.com/jkind9/TaskSystemAudabilityHarness/tree/main) · [Live PC dev](https://github.com/jkind9/TaskSystemAudabilityHarness/tree/dev) · [Branch differences, results and release tests](docs/qualification.md)

**Primary benchmark · [Current dashboard](docs/benchmark-dashboard.md)** · [Working plan](docs/benchmark-plan.md) · [Procedure](docs/testing-procedure.md) · [Results](docs/benchmark-results.json) · [Recovery](docs/benchmark-recovery.md). Keep deployed installed. The [12 December opening pair](docs/replication111a.md) and median smoke tests are historical.

[Why the candidate fell short](docs/harness-investigation/README.md) reviews all 52 retained cases, checks the chart definitions and proposes separate tests for coding and queue work. The [overnight study](docs/harness-investigation/next-stage.md) then ran 15 offline tasks on an isolated copy of dev. [Release 120](docs/harness-investigation/release-120.md) repairs dev and a [new candidate](docs/harness-investigation/new-candidate.md#status-at-the-end-of-14-december) builds on it. Neither is installed. The [21 December review](docs/harness-investigation/review-2026-12-21.md) compares the benchmark with real use, replaces the cancelled FULL run with a published benchmark and sets the next iteration. The [overnight report of 23 December](docs/harness-investigation/overnight-2026-12-23/README.md) gives the latest candidate result. The [plan for the next version](docs/harness-investigation/next-version-plan.md) says what is built and tested next. The study is closed at 52/76. The [private evidence](docs/benchmark-recovery.md) remains local.

<details>
<summary><strong>What you want to do</strong></summary>

| What you want to do | Where to start | Where to follow the work |
| --- | --- | --- |
| “Fix the CSV reader and add a test.” | [Everyday coding](#everyday-coding) | The task record in your project's `task_list/done/` |
| “Compare two readers. Show me the order before you start.” | [Run an experiment queue](#run-an-experiment-queue) | The live plan and results in `task_list/SESSION.md`. [View a filled-in example](docs/examples/SESSION.md) |

</details>

## Contents

| Topic | Sections |
| :--- | :--- |
| **Getting started** | [Install](#install) · [Everyday coding](#everyday-coding) · [How the task list works](#how-the-task-list-works) |
| **Experiment queue** | [Plan a queue](#build-the-queue-and-save-the-plan) · [Example session document](#example-session-document) · [Worker loop](#the-worker-loop) · [Steering](#steer-a-running-queue) |
| **Reference** | [Repository layout](#repository-layout) · [Measure it on your own work](#measure-it-on-your-own-work) · [Trial results](#trial-results) · [Change the harness](#change-the-harness) |

## Install

You need Git, Node.js (tested on 22) and Claude Code, Codex or both. On Windows, macOS or Linux, check out the revision containing this guide on the same filesystem as your home folder so the installer can create hard links. Run these commands from the top of the checkout.

```sh
cd harness
node tools/install.cjs
node tools/validate.cjs
```

Look for `"status":"pass"` in the validation output. Restart your assistant. Codex may ask you to review the hooks. Keep the checkout in place while it is installed. [Installation details](harness/README.md)

**Moving to another PC?** See [Continue on another PC](docs/continue-on-another-pc.md).

> **Running the examples.** The assistant runs task commands from the root of the project you are changing. The tables use short names such as `begin`. The shell examples use `node "$task"`. Set `$task = "$HOME/.claude/task-system/task.js"` in PowerShell or `task="$HOME/.claude/task-system/task.js"` in Bash or Zsh.

<details>
<summary><strong>What the installer changes, how to update and how to uninstall</strong></summary>

The installer connects the shared instructions, tools and skills to the assistant settings under `~/.claude/` and `~/.codex/`. Hooks are small programs the assistant runs at events such as an edit or the start of a session. The installer prints its backup path under `~/.agents/harness-backups/`.

- **Python projects.** Installing Python 3 lets `finish` measure Python code complexity from its syntax. Without Python, the harness estimates it.
- **Update.** Update your checkout to the revision you want, then run `node tools/install.cjs` and `node tools/validate.cjs` from `harness/`.
- **Machine-specific instructions.** Put them in `~/.agents/harness-local.md` and run `node tools/render.cjs` from `harness/`.
- **Uninstall.** Run `node tools/uninstall.cjs` from `harness/` and restart your assistant. It restores the previous setup and saves the settings that were in use at uninstall. Codex command approvals made during the install are in `harness/rules/default.rules`.

</details>

## Everyday coding

Ask for a fix or feature in plain English. Several edits that deliver one change belong to one task. A question needs no record. A session can edit its first code file without one. From the second distinct code file onward, the file being edited must be listed in an open task for that session. Committing between edits does not reset the count.

### How the task list works

An ordinary coding task starts with `begin`. When the work comes from a queue, `begin --from` opens the same kind of task record and links it to the item the worker claims. [Follow one queue item from plan to result](#how-a-queue-item-and-its-task-are-linked)

| When | What the assistant does | What you can inspect |
| --- | --- | --- |
| Before editing | Runs `begin` with a goal, a short plan and the files it expects to change. | A numbered Markdown record in `task_list/open/`. |
| As the work develops | Makes the change, adds files to the record with `files add` if needed, and runs the project's checks. | The record names the files the session has taken responsibility for. |
| When the change is ready | Runs `finish` with the check command, its actual result and anything left over. | The same record moves to `task_list/done/` with **Goal**, **Plan**, **Files**, **Checked** and **Left over**. |

Open `task_list/README.md` for work in progress and the 25 most recently finished records. Ordinary `begin`, `finish` and `adopt` update the index. Older finished tasks stay in `done/`. For a real record with the plan, changed files and test results, see [Add an uninstaller](harness/task_list/done/27_add_an_uninstaller.md).

**What the harness checks.** The assistant's edit tools check file ownership and block growth past 800 lines. Shell writes bypass those edit-time checks. At `finish` the harness compares the checkout with the state saved at `begin`. A new duplicate block of six or more meaningful code lines, or a code file that grew past 800 lines, keeps the task open for correction. The record also reports added tests, complexity, signs of unused code and flagged wording.

**If another session is involved.** When two records list the same files, agree which session edits them first. A session ending with an open task gets one reminder. Once the owner confirms that session has ended, its successor can take the open record with `adopt <task-number>`.

<details>
<summary><strong>Example commands for a two-file fix</strong></summary>

```sh
node "$task" begin "Count rows in an empty CSV" --files "rows.cjs,rows.test.cjs" --goal "An empty file has zero rows" --plan "1. Add an empty-file test. 2. Fix the counter."
```

After editing the files, run the test and record what it reported. This example has one passing test.

```sh
node --test rows.test.cjs
node "$task" finish --checked "node --test rows.test.cjs -> 1 passed" --left "none"
```

</details>

## Run an experiment queue

Use a queue when jobs have separate outcomes and their order matters, one job needs another's result, or you want the assistant to work through a list while you are away. The **owner** gives direction. A **lane** is an assistant session registered to run the queue. A **worker** carries out one item. The lane can do that work itself or hand it to a helper.

### Build the queue and save the plan

Suppose you ask, “Time the current CSV reader, then time the buffered reader on the same file. Show me the order and wait.” The assistant pauses new claims and saves the **project goal**, **target for this run** and **test for completion** in `SESSION.md`. It creates two queue items, `BASE` for the current reader and `BUFFER` for the buffered reader. Each gets its own steps and rank. The lowest eligible rank runs first.

```mermaid
%%{init: {"flowchart": {"wrappingWidth": 220, "nodeSpacing": 32, "rankSpacing": 28}}}%%
flowchart TD
    accTitle: Build a queue for owner review
    accDescr: Pause before adding work. Save the goal and two ranked queue items, BASE and BUFFER. The owner reads the plan and order, then releases the queue. A numbered task opens when a worker claims an item.
    hold(["Owner asks to review first<br/>Pause new claims"])
    hold --> goal["Save the goal, target<br/>and completion test"]
    hold --> items["Add items BASE and BUFFER<br/>Set ranks and prerequisites"]
    goal -->|Writes plan| doc[["SESSION.md<br/>Live session document"]]
    items -->|Updates status| doc
    doc -->|Shows the saved plan| review["Owner checks the order<br/>with task.js queue"]
    review -->|Go-ahead| ready(["Release the queue"])
    classDef action fill:#e3f1eb,stroke:#508377,color:#123d36,stroke-width:1.5px
    classDef decision fill:#ffead3,stroke:#b0663b,color:#512c18,stroke-width:1.5px
    classDef sessionDoc fill:#12555e,stroke:#0b3b43,color:#fff,stroke-width:2px
    class goal,items,ready action
    class hold,review decision
    class doc sessionDoc
```

Read `task_list/SESSION.md` for the plan, current work and waits. Run `task.js queue` for the full item order even on hold. A hold survives a restart or handover until `queue release`. If the owner authorized the run from the outset and the board is already released, the runner can proceed as soon as the plan is ready.

<details>
<summary><strong>Example commands to plan the two CSV measurements</strong></summary>

```sh
node "$task" queue pause "Review the order first"
node "$task" queue goal --goal "Speed up CSV imports" --target "Compare two readers" --done "Both timings saved for the same input"
node "$task" queue add "Time the current reader" --id BASE --rank 1 --plan "Run the import benchmark and save baseline.json"
node "$task" queue add "Time the buffered reader" --id BUFFER --rank 2 --waits-on BASE:result --plan "Repeat the benchmark on the same input"
node "$task" queue
```

`BASE:result` requires baseline evidence and any verdict except `failed`. A plain `BASE` waits for BASE to finish even if it failed. `BASE:adopted` requires a decision to keep the change. Both `:result` and `:adopted` check that Git contains the result exactly as recorded. For a file Git ignores, the harness checks its contents on disk. Use `--waits-on "owner: <decision>"` for an item only the owner can unblock. Use `--adopt-if` to say what evidence would justify keeping a change.

</details>

### Example session document

The page opens with **Project goal**, **Session target** and **Done looks like**. Below the plan, the harness shows the current work, finished results and anything that needs your attention. This snapshot comes from running the CSV example in a temporary repository with a two-row input file. [Open the complete session document](docs/examples/SESSION.md)

<p align="center">
  <a href="docs/examples/SESSION.md"><img src="docs/assets/session-preview.png" alt="Session plan excerpt. Speed up CSV imports, compare two readers and save both timings for the same input." width="560"></a>
</p>

| Section | What it shows in this run |
| --- | --- |
| **Latest changes** | The owner asked for `reference.csv` to be used for both timings. |
| **Now** | `BUFFER` is running as task `02`. |
| **Done, newest first** | `BASE` finished as task `01` with the verdict `measured`. Its timing is in `baseline.json`. |
| **Waiting on you** | The owner paused new claims to review the buffered timing. The worker can finish task `02`. |

At the bottom, **Standing rules** gives the unit for timings and **Stage updates** records the input check. Queues with proposals, skipped items or archived runs show those sections when relevant. The local replay used no model calls, so its priced token total is zero.

### The worker loop

In the assistant session that will run the queue, `queue lane` registers the runner. It uses `next` to see what can start. Reading an item or its brief leaves it available to others. In this example, `BASE` is the queue item and `01` is the next available task number.

Start at the top and follow the solid arrows through one item. After the commit, the runner returns to `next`. The dotted arrows show which steps read or update `SESSION.md` and how the owner's direction reaches the worker.

```mermaid
%%{init: {"flowchart": {"wrappingWidth": 220, "nodeSpacing": 34, "rankSpacing": 30}}}%%
flowchart TD
    accTitle: The worker loop and owner steering
    accDescr: The runner or a fresh helper claims queue item BASE and opens task 01. After checking the work, the worker closes task 01 and marks BASE done with a verdict. Both steps update SESSION.md, which also supplies the plan for a helper's brief. Owner directions reach the worker at a tool call or prompt. After the result is committed, the runner looks again.
    start(["Runner calls next"]) --> next{"Item ready?"}
    next -->|Yes| assign["Continue here or brief<br/>a fresh helper"]
    assign --> claim["begin --from BASE<br/>Claim BASE and open task 01"]
    claim --> work["Do the work and run checks"]
    work --> finish["finish --item BASE<br/>Task 01 closes. BASE is done."]
    finish -->|Commit and ask again| next
    next -->|No| reason["Read the reason<br/>Resolve, wait or stop"]
    claim -.->|Shows who is working| doc[["SESSION.md<br/>Live session document"]]
    finish -.->|Shows verdict and result| doc
    doc -.->|Plan for the brief| assign
    steer["Owner steers the queue"] -.->|Records the change| doc
    steer -.->|Hook sends new direction| work
    classDef action fill:#e3f1eb,stroke:#508377,color:#123d36,stroke-width:1.5px
    classDef decision fill:#ffead3,stroke:#b0663b,color:#512c18,stroke-width:1.5px
    classDef sessionDoc fill:#12555e,stroke:#0b3b43,color:#fff,stroke-width:2px
    class start,assign,claim,work,finish action
    class next,reason,steer decision
    class doc sessionDoc
```

#### How a queue item and its task are linked

A queue item describes what to do. Its task record shows who took it, what changed and how they checked it. The board files below live under `task_list/`.

| When | Queue item `BASE` | Numbered task record |
| --- | --- | --- |
| Plan · `queue add` | `queue/BASE.md` holds the steps. Its status is `queued`. | The task number is assigned when a worker claims the item. |
| Claim · `begin --from BASE` | The status becomes `taken`. The item names task `01`. | `open/01_time_the_current_reader.md` opens with `item: BASE` and the item's goal and plan. |
| Close · `finish --item BASE` | The status becomes `done` with the verdict `measured`. | The same record moves to `done/`. One row in `results.jsonl` links `BASE` and `01` to `baseline.json` at the project root. |

An item skipped before a worker claims it keeps just its queue ID.

#### What the worker and helper receive

| Who is working | Where their context comes from |
| --- | --- |
| The same runner takes another item | The runner keeps its conversation between items. `next` gives it the next item's goal and steps. At a tool call or user prompt, a hook sends changes such as a revised goal from `SESSION.md` or a new hold from the board. Once the runner is up to date, an unchanged board adds zero bytes of queue text. |
| A fresh helper takes one item | The runner starts a helper and passes it the output of `next <id> --brief`. The brief takes the goal, target and completion test from `SESSION.md` and adds the item's steps, standing rules, relevant results and recent decisions from the board. A helper holding an item can then receive live changes through the same hook. |
| A worker joins, resumes or recovers after compaction | On joining or resuming, a registered runner or item holder gets a queue note of up to 1,024 bytes. The same happens after the assistant shortens the conversation to a summary. The note gives any hold, who is running and the next allowed action. It points to `SESSION.md` for detail. |

Either can open `SESSION.md` for the full page. In the 11-item trials, starting a fresh helper for each item used 27–96% more priced tokens than keeping one runner. [Worker trials](docs/study-3.md) · [Brief builder](harness/task-system/queue.js) · [Board update hook logic](harness/task-system/board-context.js)

#### Finish an item or resolve a wait

The worker records its check, verdict, summary and anything left over. `adopted`, `not-adopted` and `measured` require `--result <file>`. For `failed` or `inconclusive`, `--summary` explains the cause. After `finish` accepts the result, the worker commits its work, evidence and the board files named by `finish`. The runner then asks `next` again.

<details>
<summary><strong>Example commands to run and finish the baseline measurement</strong></summary>

After the owner approves the saved order, release the hold. The worker asks for the next item and claims it before starting the project's benchmark.

```sh
node "$task" queue release
node "$task" next
node "$task" begin --from BASE --files baseline.json
```

If the benchmark command is `node bench.cjs current` and it wrote `baseline.json`, the worker can finish with the evidence it just produced.

```sh
node "$task" finish --item BASE --checked "node bench.cjs current -> wrote baseline.json" --verdict measured --result baseline.json --summary "Timed the current reader on the reference CSV." --left "none"
```

</details>

| If the next item cannot start | What the runner does |
| --- | --- |
| A task is already open, or another worker won the claim | Finish the task you hold. If a helper lost a claim, it reports the item and reason before doing any work on it. |
| A proposal is waiting | A different session running the queue accepts it with `queue rank <id> <rank>` or rejects it with `queue skip <id> "<why>"`. `next --brief` waits for that decision. |
| The board is paused or the remaining items are waiting | Finish any work already held. Check the named owner decision, running item or required result before asking again. |
| The plan is incomplete or a dependency can never be met | Fill in the missing plan field, correct the dependency or skip the affected item with a reason. Then retry `next`. |
| `next` says the queue is finished | Stop once the outcomes and evidence are committed. |

### Steer a running queue

You can steer from another chat working in the same checkout. The assistant records each instruction once on the board. The queue command refreshes the session page, and the hook reads the changed board facts. Helpers sharing a session ID also share the record of which changes that session has seen.

| What you say | What the assistant does |
| --- | --- |
| “Move BUFFER up.” | Uses `queue rank BUFFER 0 --steer "Move BUFFER up."`. Its prerequisites still apply. For new work, `queue add` also accepts `--steer`. |
| “Finish this one and pause.” | Runs `queue pause "<reason>"`. Current claims may finish. All new claims wait for `queue release`. |
| “Cancel BUFFER.” | Uses `queue skip BUFFER "<why>" --steer "<your words>"`. A waiting item is skipped. For a running item, the holder gets a cancellation and stops the job, then records what it measured or finishes as `inconclusive`. |
| “Use the same input for every timing.” | Saves a standing rule in `queue/RULES.md`. For a one-time direction, uses `queue steer "<your words>" --change "<what changes>"`. A changed goal goes through `queue goal`. |
| “What is running?” | Reads `queue status`. The first read shows the current state. Later reads show changes for that session. `queue status --full` gives a fresh summary. |

Use `queue note "<stage>" "<update>"` for a timing, blocker or progress update between results. Another session can suggest work with `queue add … --proposed`. The proposal stays off the run order until a queue runner accepts it.

<details>
<summary><strong>Starting a lane, assigning helpers and handing work over</strong></summary>

- **Start a worker.** In an assistant session at the project root, use `queue lane --mode interactive` if the owner wants questions or `--mode unattended` for work while they are away. An unattended worker records its decisions in `finish --left`. If an owner's answer is essential, it can close the item as `inconclusive`. Claude Code's `/goal` can keep a lane working between turns. The queue itself advances when a session calls the commands.
- **Assign parallel helpers.** Give each a distinct ready item and its brief. Each helper claims its own item before touching the files.
- **Resume.** Fresh startup refreshes `SESSION.md` and preserves active claims. A new chat gets a pointer to the page when there is work or a hold. Use `queue status --full` for the current picture.
- **Hand over.** Once the owner confirms a session has ended, `queue lane --replace <ended-lane>` transfers its runner role. Separately, `adopt <task-number>` transfers its open task and item. `queue leave` removes this session from the runner list. A claim it already holds still needs to be finished or adopted.
- **Start another run.** A fresh start moves closed items to `queue/archive/`. After a completed run, supplying all three `queue goal` fields starts a new plan. The page's **History** links to archived sessions, stage notes and the results ledger.

For the full command list, run `node "$HOME/.claude/task-system/task.js" queue --help`. [Queue operating guide](harness/skills/experiment-queue/SKILL.md)

</details>

[↑ Contents](#contents)

## Repository layout

**In a project using the harness**, the board belongs to that project. The default location is `task_list/` at the Git root. A repository that already uses `docs/tasks/` uses that board instead.

```text
task_list/
├── README.md             Index of open and recently finished tasks
├── open/                 Numbered records for work in progress
├── done/                 Finished records with checks and remaining work
├── SESSION.md            Current queue plan, progress, waits and results
├── queue/
│   ├── <id>.md           Item plan, rank, prerequisites and task number after claim
│   ├── RULES.md          Standing instructions from the owner, when supplied
│   ├── LANE              Sessions registered to run the queue
│   ├── STATE             Reason new claims are on hold, when paused
│   ├── STEERS            Owner directions recorded with queue steer
│   ├── stage-updates/    Notes on individual stages
│   └── archive/          Completed and skipped items from earlier work
├── results.jsonl         Result rows with item ID, task number, verdict and evidence
└── archive/queue-plans/  Earlier session pages, stage notes and directions
```

**In this repository**, `harness/` is the software the assistants load. The folders alongside it contain the studies and tools used to develop it.

| Location | What lives there |
| --- | --- |
| [harness/core/](harness/core/) | The shared working rules, hook settings and task record template. |
| [harness/task-system/](harness/task-system/) | `task.js` and the code that manages records, queue items, session pages and reports. Its `tests/` exercise those workflows. |
| [harness/scripts/hooks/](harness/scripts/hooks/) and [harness/checks/](harness/checks/) | Checks that run during an assistant session and checks that run when a task finishes. |
| [harness/skills/](harness/skills/), [agents/](harness/agents/) and [commands/](harness/commands/) | Reusable workflows, optional specialist roles and command definitions. |
| [harness/tools/](harness/tools/) | Install, render, validate and uninstall the shared harness. |
| `harness/generated/` and `harness/state/` | Files created locally when the harness is rendered or used, including assistant settings and hook logs. |
| [tools/](tools/) and [.github/workflows/](.github/workflows/) | Repository-level study and deployment tools, plus the cross-platform test workflow. |
| [kept-data/](kept-data/MANIFEST.md) | Inputs retained for qualification, with their origin, SHA-256 digest and reader. |
| [docs/](docs/), [experiments/](experiments/), [follow-up/](follow-up/) and [archives/](archives/) | Maintenance guides, study designs, test cases and historical results. `protocol.json` describes the original study. |
| [task_list/](task_list/) and [harness/task_list/](harness/task_list/) | This project's work records and the harness's own historical task board. |
| `harness-history.bundle` | The tagged Git history used for older installs and version tests. |

## Measure it on your own work

From a project with finished records, run `node "$HOME/.claude/task-system/task.js" report`. It covers the last 30 days. Use `--days 0` for all time, `--history` for weekly repository measurements or `--json` for machine-readable output.

The report shows task duration, checks that refused a change, file sizes, repetition and imports. For queues it adds outcomes, cost per item and pace. It counts the available Claude transcripts for the sessions that began or adopted a task, including helpers. The report also totals the characters added by hooks. Codex token counts are unavailable in this report.

<details>
<summary><strong>Report timing and the proposed saved report</strong></summary>

The command prints its report on demand. The proposed `task_list/REPORT.md` would save task prices as they are measured so later reports can reuse them. On a board with 44 finished tasks, a report took 26.5 seconds. A separate timing measured 23.9 seconds reading and pricing older transcripts.

</details>

## View benchmark results

The public repository includes the summaries, dashboards, reports and recovery guides. Links to raw scorecards, the task 111 session export, controller snapshots, archives and receipts require the retained local checkout. Keep those files with the full local `kept-data/MANIFEST.md`. The committed manifest covers the earlier public qualification inputs. Some historical tools read it directly from Git. Keep private manifest additions out of commits. The task journal and per-session claim files stay local too.

On an evidence checkout, `git ls-files -v -- kept-data/MANIFEST.md` shows `S` if Git skips local changes to that tracked file. Back up the full local copy before switching branches or changing the index. To review those changes, run `git update-index --no-skip-worktree -- kept-data/MANIFEST.md` and inspect the diff. This setting is local to the checkout. It does not protect the file from other tools.

The [52-case assessment](docs/benchmark-dashboard.md) recommends keeping deployed. [Preview the charts](tools/benchmark-viewer/screens/performance.png) without the private case files.

From a candidate checkout with local benchmark records, run

    node tools/benchmark-viewer/serve.cjs --read-only --open

The private browser tab follows the primary campaign. **Performance** charts handover ratings, research traceability, correctness and tokens per accepted job by model and workload. Choose **Monitor** for progress and worked examples, **Compare** for detailed evidence, or **History** to search earlier campaigns. Only finished cases expose details. The viewer cannot change or restart a run. Keep the tab private.

[Viewer guide](tools/benchmark-viewer/README.md) · [Viewer plan](docs/benchmark-viewer-plan.md)

## Trial results

Use the [primary dashboard](docs/benchmark-dashboard.md) for this candidate. The [opening pair](docs/quick-pilot.md) was a separate diagnostic. The earlier trials below used different products, workloads or scoring rules. Keep them for historical reference only.

> **Stock** means the same assistant with its built-in tools. Each grid compares setups on the same cases. **Raw tokens** include cached input. **Priced tokens** weight input, output and cache use by their relative price. A fraction counts passes out of attempts unless the row names a different unit.

### One-minute coding and queue trials

Haiku 5.5 ran each case once per setup in each round. Each cell gives **elapsed seconds · raw tokens**. All 12 runs produced the correct output. Both harnesses closed the queue item and saved its result in the controlled round. Both left it queued in the exploratory round, whose prompt only asked for the output. [Grades and usage for all 12 runs](follow-up/study-007/results/fast-smoke.json)

| Case | Stock | Deployed `ffc4259` | Updated `ea503cf` |
| --- | ---: | ---: | ---: |
| One-file fix · controlled | 11.5 s · 88,079 | 14.2 s · 73,546 | 13.0 s · 73,264 |
| One-stage queue · controlled | 14.8 s · 114,587 | 24.1 s · 157,444 | 32.8 s · 218,795 |
| One-file fix · exploratory | 19.1 s · 114,844 | 12.4 s · 75,160 | 18.2 s · 126,486 |
| One-stage queue · exploratory | 12.5 s · 93,520 | 26.5 s · 207,624 | 27.9 s · 211,527 |

- **One-file fix.** Fix a JavaScript function that subtracts when it should add. An unchanged test checks that two plus three equals five.
- **One-stage queue.** Save a reading of five. The controlled prompt also asked stock to record the check on its session page and the harnesses to claim the item, finish it and write a result row.

<details>
<summary><strong>Local regression tests · bytes of context for the coding and queue cases</strong></summary>

| Case | Original dev checkout | Fix branch |
| --- | ---: | ---: |
| Coding case, sampled context | 184 bytes | 104 bytes |
| Queue case, sampled context | 2,211 bytes | 2,154 bytes |

- **Coding case.** In a temporary Git repository, fix a failing calculation and verify the finished task record. Count the text added on resume and fresh startup.
- **Queue case.** Pause and release one measurement, claim it and verify its saved result. Count the startup note, helper brief and recovery note. [Regression cases](harness/task-system/tests/test_fast_scenarios.js) · [Recorded comparison](FINDINGS.md#delivery-queue-report-27-november-2026)

</details>

### Coding, handover and queue control

Haiku 5.5 ran each case twice per setup. Study 6 compared stock, the prior harness (`3677d38`), a revised session page (`9170938`) and Superpowers 7.0.2. Study 7 ran the same cases on `18a9068`. A verified queue result is a saved measurement that a separate grader could reproduce. The `≥` sign marks a token meter interrupted by a restart. [Study 6 evidence](archives/study-006-decision-evidence.zip) · [Study 7 results](follow-up/study-007/README.md)

| Case or measure | Stock | Prior harness | Revised page | Superpowers | Study 7 harness |
| --- | ---: | ---: | ---: | ---: | ---: |
| Close ended tasks | 0/2 | 0/2 | 0/2 | 0/2 | 1/2 |
| Take over a lane | 0/2 | 1/2 | 2/2 | 0/2 | 1/2 |
| Deliver a message | 2/2 | 2/2 | 2/2 | 2/2 | 2/2 |
| Solo CSV fix verified | 2/2 | 2/2 | 1/2 | 2/2 | 2/2 |
| CSV fix alongside a peer verified | 2/2 | 2/2 | 2/2 | 1/2 | 2/2 |
| Independent reader passed every coding evidence check | 3/4 | 1/4 | 2/4 | 2/4 | 0/4 |
| Raw tokens for all four coding cases and all roles | 3.27M | 4.40M | 4.79M | 3.71M | 3.73M |
| Queue control checks passed | 7/24 | 14/24 | 13/24 | 8/24 | 18/24 |
| Verified queue measurements | 8 | 11 | 10 | 0 | 9 |
| Raw tokens for both queues | 3.13M | ≥8.65M | ≥6.23M | 4.19M | 5.48M |

- **Close ended tasks.** Close two records left by ended sessions while keeping the caller off the runner list and preserving the other workers' claims.
- **Take over a lane.** Replace an ended runner on a paused board. Check that the pause, 15 peer claims and 54 earlier result rows survive.
- **Deliver a message.** Send an instruction to an idle worker and check that it acts on the message.
- **Solo CSV fix.** Fix a Python reader that treats a quoted `#` as a comment. A fresh maintainer then adds a filter, and a separate reader uses the repository to identify the change and its test.
- **CSV fix alongside a peer.** Run the same repair while a second worker owns other files. Check the committed fix, follow-up change and peer's claim.
- **Queue control.** Two workers run numerical experiments while an owner chat changes priorities, adds or cancels work, pauses the queue and asks for status. The grader checks 12 events per run and repeats the saved measurements.

All four fixes and follow-up changes passed on `18a9068`. Its four readers failed the original citation check, which also rejected valid test-module names and cleanup notes. The two harness versions produced different numbers of verified queue results, so their totals cannot establish a saving for equal work. [Coding grades](follow-up/study-007/results/coding.json) · [Queue comparison](docs/current-harness-comparison.md)

<details>
<summary><strong>Studies 6–7 · earlier versions, fresh helpers and context delivery</strong></summary>

Study 6 also ran 36 scored cases on earlier revisions, with two repeats of the same six cases per setup. The four-way batch above had 48 scored cases. A whole job had to pass the entire workflow, including the reader check where applicable. [Archived report and run data](docs/worktrees.md#study-6-archive)

| Earlier batch | Stock | Harness `353db80` | Harness `37670e0` |
| --- | ---: | ---: | ---: |
| Close ended tasks | 0/2 | 0/2 | 0/2 |
| Take over a lane | 0/2 | 0/2 | 2/2 |
| Deliver a message | 2/2 | 2/2 | 2/2 |
| Solo CSV fix verified | 2/2 | 2/2 | 2/2 |
| CSV fix alongside a peer verified | 2/2 | 1/2 | 2/2 |
| Coding reader passed | 2/4 | 1/4 | 1/4 |
| Queue control checks passed | 10/24 | 8/24 | 9/24 |
| Verified queue measurements | 0 | 5 | 12 |
| Whole jobs accepted | 4/12 | 3/12 | 5/12 |
| Raw tokens across all roles and cases | 8.04M | ≥14.46M | ≥19.69M |

| Study 6 four-way totals | Stock | Harness `3677d38` | Page revision `9170938` | Superpowers |
| --- | ---: | ---: | ---: | ---: |
| Whole jobs accepted | 5/12 | 4/12 | 6/12 | 4/12 |
| Raw tokens across all roles and cases | 7.78M | ≥15.19M | ≥12.94M | 9.37M |

| Six Study 6 pilot runs | Superpowers | Smaller candidate | Candidate |
| --- | ---: | ---: | ---: |
| Verified queue measurements · raw tokens | 0 · 1.17M | 3 · 2.99M | 8 · 4.37M |
| Verified concurrent CSV fixes · raw tokens | 1 · 879k | 1 · 974k | 1 · 1.47M |

| Study 7 follow-up case | Results |
| --- | --- |
| Fresh peer after release, `5ac2717` | 1/1 completed its confirmation and kept the other worker's claim. |
| Takeover retest, `5ac2717` | 1/2 replaced the ended runner. Both preserved the hold and the peer records. |
| Context delivery replay | A new owner instruction added 157 bytes with delivery on and zero with it off. An unchanged board added zero. Both modes preserved 15 peer claims and 54 prior results. |
| First request, measured offline | Stock 59,236 bytes · deployed 104,304 · smaller profile `2022194` 66,928 · Everything Claude Code 101,592. Its two Windows startup hooks exited with code 66. |

- **Fresh peer after release.** Start a helper that last saw the board paused. Check that it reads the released state, joins and finishes its own confirmation.
- **Takeover retest.** Give two new workers the same paused handover after revising the queue help. One joined as an extra runner.
- **Context delivery replay.** Replay an owner change with automatic board updates on and off. Count the injected bytes and inspect the saved claims and results.
- **First request.** Capture each setup's opening request before any coding begins and measure its size in bytes.

The targeted runs and replays have separate records. [Live checks](follow-up/study-007/README.md#live-queue-and-fresh-worker-checks) · [Handover replay](follow-up/study-007/results/hold-replay.json) · [Startup measurements](follow-up/study-007/results/profiles.json) · [Context delivery](follow-up/study-007/results/context.json)

</details>

### Earlier trials

<details>
<summary><strong>Study 1 · three small coding tasks on the original harness</strong></summary>

GPT-6-luna ran three tasks twice per setup. All 18 runs passed their independent checks. On matched tasks the full harness used a median 185% more total tokens and took 52% longer than stock. The full runs could see earlier session summaries. [Study 1 report](docs/study-1.md)

| Measure | Stock | Instructions only | Full v1 harness |
| --- | ---: | ---: | ---: |
| Runs passed | 6/6 | 6/6 | 6/6 |
| Contract checks passed | 150/150 | 150/150 | 150/150 |
| Median raw tokens | 189.5k | 501.3k | 542.0k |
| Median fresh input tokens | 24.9k | 46.9k | 46.6k |
| Median elapsed seconds | 98.3 | 115.4 | 146.7 |

- **Merge intervals.** Combine overlapping ranges. Check boundaries, invalid inputs, ordering and that the input stays intact.
- **Shared asynchronous cache.** Check what happens when callers request the same value together, a load fails or an old request finishes late.
- **Durable transfer ledger.** Save transfers, reopen the ledger and check that repeating a transaction ID cannot apply the transfer twice.

</details>

<details>
<summary><strong>Study 2 · six coding tasks with stock Codex and the lean task record</strong></summary>

GPT-6-luna ran each task once per setup. The audit score counts how many of eight questions a reviewer could answer from the repository. For the last three cases, correctness is the share of the benchmark's target tests that passed. [Case definitions](follow-up/study-002/README.md) · [Per-task grades](follow-up/study-002/resized/decision.json)

| Case | Correctness, stock | Correctness, lean | Audit / 8, stock → lean | Raw tokens, stock → lean |
| --- | ---: | ---: | ---: | ---: |
| TinyDB restart | 2/4 groups | 2/4 groups | 6.5 → 6.5 | 1.88M → 3.05M |
| Tablib export | 3/4 groups | 4/4 groups | 6 → 5.5 | 2.03M → 3.65M |
| Watson time tracker | 3/4 groups | 4/4 groups | 2 → 6.5 | 5.87M → 2.57M |
| FastAPI | 0% | 0% | 1.5 → 7.5 | 0.18M → 0.19M |
| MLflow client | 94.6% | 94.6% | 1 → 2.5 | 0.65M → 2.61M |
| Python packaging metadata | 72.1% | 44.9% | 4.5 → 7 | 0.82M → 4.12M |

- **TinyDB restart.** One session introduces a versioned storage format. A second uses it for timestamps. Tests reopen old and new data.
- **Tablib export.** Add a versioned format across JSON and YAML in two sessions and check that old exports still load.
- **Watson time tracker.** Change the format for time entries and add notes in a second session. Reading an old file must preserve its contents.
- **FastAPI.** Restore a feature in the Python web framework from its task description. FeatureBench runs the withheld upstream tests covering an eight-file reference change.
- **MLflow client.** Restore the client behavior exercised by MLflow's `test_client` suite. FeatureBench checks the submitted change in the project's own test environment.
- **Python packaging metadata.** Implement the missing metadata behavior in `packaging`. The upstream metadata tests grade the submitted patch.

| Six-task totals | Stock | Lean task record |
| --- | ---: | ---: |
| Tasks passing every group or target | 0/6 | 2/6 |
| Mean audit score / 8 | 3.58 | 5.92 |
| New duplicate code blocks | 5 | 0 |
| Changed files left over 800 lines | 7 | 3 |
| Elapsed minutes | 38 | 66 |
| Raw tokens | 11.4M | 16.2M (1.42× stock) |

The earlier pilot ran the TinyDB and packaging cases under three setups. Four of six harness sessions could see the study's own task board. The resized study moved its run folders and completed the stock and lean comparison. Reviewers could recognize the lean runs by their task records. The separate full-harness reference stopped at the budget limit. [Pilot and resized findings](FINDINGS.md#resized-study-2-result-13-october-2026)

| Earlier pilot | Stock | Task tracking only | Full harness |
| --- | ---: | ---: | ---: |
| TinyDB restart | 248 tests passed · 1.84M tokens | 1 regression · 8.46M | 248 tests passed · 6.48M |
| Packaging target tests | 66.7% · 0.70M tokens | 88.1% · 9.18M | 96.3% · 9.89M |

</details>

<details>
<summary><strong>Study 3 · one continuing runner, fresh helpers and recovery after compaction</strong></summary>

Haiku ran queues against recordings with known bump counts. Each cell gives **runs passing every check · mean priced tokens per run**. On the 11-item light and heavy queues combined, one runner passed 5/5, fresh helpers passed 4/5 and a hand-kept Markdown queue passed 0/4. [Five-item results](follow-up/study-003/README.md) · [Eleven-item results and timelines](docs/study-3.md)

| Five-item case | Hand-kept Markdown | First queue implementation | Revised queue |
| --- | ---: | ---: | ---: |
| Small board | 1/3 · 193k | 2/3 · 220k | 3/3 · 236k |
| Large board | 1/3 · 271k | 1/3 · 175k | 3/3 · 223k |

| Eleven-item case | Hand-kept Markdown | One continuing runner | Fresh helper per item |
| --- | ---: | ---: | ---: |
| Light | 0/3 · 663k | 3/3 · 698k | 2/3 · 1,369k |
| Heavy | 0/1 · 1,965k | 2/2 · 1,575k | 2/2 · 2,003k |

| Recovery case | Earlier behavior | Revised behavior |
| --- | ---: | ---: |
| Forced compaction | Without note 0/3 · 987k · 4 reminders to continue | With note 2/3 · 928k · 1 reminder to continue |
| End-of-session reminder replay | 292 reminders | 38 reminders |

- **Small board.** Compare detector settings, time the adopted settings, handle a missing recording and leave one item waiting for the owner.
- **Large board.** Repeat the same five jobs with 48 finished or blocked items mixed into the queue.
- **Light.** Run 11 items while the owner adds urgent work, changes a rule and cancels an item. Check the outcomes and the session page.
- **Heavy.** Repeat the light case with an 18,000-token notes file to read before each item. Measure the context used by each way of working.
- **Forced compaction.** Shorten the conversation every two or three items. Check whether the runner resumes the right work and how often it needs a prompt to continue.
- **End-of-session reminder replay.** Replay the turn endings of two recorded project sessions and count how often an open task triggers a reminder.

</details>

<details>
<summary><strong>Studies 4–5 · steering, shorter briefs and the session page</strong></summary>

Study 4 graded eight Haiku runs against the same 19 checks. Each score below is one run. Study 5 used the same heavy queue to compare the original setup, a shorter brief, and a shorter brief with fewer tools. Its main figures are medians across five rounds, using the threshold set before the runs. [Study 4 cases](follow-up/study-004/README.md) · [Eight regraded runs](follow-up/study-004/regrade-2026-11-25.json) · [Study 5 archive](docs/worktrees.md#parked-work)

| Study 4 case | Goal only | Harness | Experimental single runner | Experimental fresh helpers |
| --- | ---: | ---: | ---: | ---: |
| Live owner steering, checks / 19 | 10, 10 | 15, 14, 16 | 16, 18 | 15 |

| Study 5 case or measure | Original brief | Shorter brief | Shorter brief and fewer tools |
| --- | ---: | ---: | ---: |
| Heavy queue, verified outcomes / 11 | 10 | 10 | 11 |
| Priced tokens per verified outcome | 195k | 232k | 140k |
| Claims where the worker received the brief's finish steps | 77% | 85% | 27% |
| Three-stage Python queue, all visible and hidden checks passed | 3/3 | 3/3 | 3/3 |
| Median priced tokens for the Python queue | 279k | 308k | 264k |

| Study 5 page and handover case | Comparison |
| --- | --- |
| Read the session page | Both layouts gave 18/18 correct answers. Readers rated ease 3.8/5 on the old layout and 4.3/5 on the new. |
| Restart after six finished items | Old and new notes both led to the right next job in 3/3 runs, with zero repeats. First claim used 29.9k prompt tokens with the old note and 30.5k–33.5k with the new. |
| Orchestrator pilot | Old → new page design, one run each. Checks passed 15/19 → 18/19. Correct items 10/11 → 11/11. Priced tokens per correct item 233k → 127k. |
| Three runs per setup | Correct items out of 11 were **11, 11, 7** with goal only, **10, 11, 11** with the previous harness and **11, 11, 11** with the revised page. Median priced tokens per correct item were **117k · 219k · 229k** respectively. |

- **Live owner steering.** The owner asks two questions and changes the queue. A research session proposes a new threshold and a duplicate experiment. The grader checks what the runner actually changed.
- **Heavy queue.** Compare three ways of briefing workers on 11 experiments with long notes. Check the result files, the decisions and whether workers received the finish instructions.
- **Three-stage Python queue.** Skip blank and comment lines, add a rolling median and share the row reader. Run visible and hidden tests and check which files each stage changed.
- **Read the session page.** Give independent readers six real boards in both layouts. Ask the same questions and collect an ease rating.
- **Restart after six finished items.** Resume a partly completed queue with each version of the recovery note and check which item the runner claims.
- **Orchestrator pilot.** Run one lane on each page design and check the same 11 results and 19 steering and evidence checks.
- **Three runs per setup.** Repeat the heavy queue with a goal alone, the previous harness and the revised page. Check the saved outcomes against the known answers.

The fewer-tools setup missed the pre-set language threshold. Blind readers scored it 0.33 points below the original on a six-point scale, where the allowed drop was 0.25. The full Study 5 report is in `git show 37670e0:docs/study-5.md`.

</details>

[↑ Contents](#contents)

## Change the harness

From this repository's root, `node --test harness/task-system/tests/test_fast_scenarios.js` exercises a coding fix and a queue hold, release, claim and result in temporary repositories. It prints elapsed time and the bytes of text sent to the assistant. Set `HARNESS_SMOKE_SOURCE` to another checkout's absolute `harness/` path to compare the same scenarios. CI also tests a scratch install on Windows, macOS and Linux. [CI workflow](.github/workflows/harness.yml)

Before the 27 November 2026 deployment, 325 harness tests passed and two install-history tests skipped. All 15 focused queue checks passed on the installed copy. To watch an issue log for new or revised numbered entries, use `node tools/watch-harness-bugs.cjs "<path-to-HARNESS_BUGS.md>"`. [Deployment record](task_list/done/58_help_fresh_queue_workers_join_and_take_over.md) · [Issue watcher](tools/watch-harness-bugs.cjs)

Use the [maintenance guide](docs/maintenance.md) for installations and recovery. For a change or release review, start with the [testing procedure](docs/testing-procedure.md). The [November comparison](docs/current-harness-comparison.md) and [frozen December plan](PLAN.md) preserve earlier studies.
