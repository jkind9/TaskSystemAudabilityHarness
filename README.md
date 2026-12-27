<p align="center">
  <img src="docs/assets/harness-cover.png" alt="A purple octopus in glasses stamps a task card with a red check and holds a steaming mug." width="100%">
</p>

<h1 align="center">Task-record harness <br><sub>for Claude Code and Codex</sub></h1>

The harness gives Claude Code and Codex the same working rules. For a coding task it saves the goal, the changes and the test results in your repository. For a list of jobs (a queue) it also saves the order of work and keeps a page where you can follow each result.

This is the `candidate` branch, where a smaller version is being built. To carry on that work, read [HANDOVER.md](HANDOVER.md). [PROJECT_PLAN.md](PROJECT_PLAN.md) holds every current decision and the planned work. [task_list/SESSION.md](task_list/SESSION.md) shows where that work stands. The published version is on [main](https://github.com/jkind9/TaskSystemAudabilityHarness/tree/main).

## Install

You need Git, Node.js (tested on 22) and Claude Code, Codex or both. Put the checkout on the same drive as your home folder and leave it there while it is installed.

```sh
cd harness
node tools/install.cjs
node tools/validate.cjs
```

Look for `"status":"pass"`, then restart your assistant. Codex may ask you to review the hooks, which are small programs the assistant runs at events such as an edit.

- **Update.** Check out the revision you want and run the same two commands again.
- **Rules for one machine.** Put them in `~/.agents/harness-local.md` and run `node tools/render.cjs` from `harness/`.
- **Uninstall.** Run `node tools/uninstall.cjs` from `harness/` and restart your assistant. Your previous setup comes back.

Backups go to `~/.agents/harness-backups/`. See [harness/README.md](harness/README.md) for options and [docs/maintenance.md](docs/maintenance.md) for recovery.

## Everyday coding

Ask for a fix or feature in plain English. A question or a one-file change needs no record. From the second code file on, the assistant keeps one.

| When | What the assistant does | What you can read |
|---|---|---|
| Before editing | `begin` saves the goal, a short plan and the files it expects to change. | `task_list/open/` |
| While working | `files add` lists any extra file. | The same record |
| When done | `finish` saves the check it ran, the result and anything left over. | `task_list/done/` |

`task_list/README.md` lists open and recent records. The harness refuses an edit to a file no open task lists. It also refuses growth past 800 lines, and a copied block of six or more lines that involves production code keeps the task open.

If a session ends with its task open, tell the next session the first one has ended. It can then take over with `adopt <task-number>`.

## Run a queue

Use a queue when one job's result changes the next, or when you want a list worked through while you are away. For example: "Time the current CSV reader, then the buffered one on the same file. Show me the order and wait."

The assistant saves the goal, the order and what done looks like in `task_list/SESSION.md`, then waits for your go-ahead. [See a filled-in page](docs/examples/SESSION.md).

<p align="center">
  <a href="docs/examples/SESSION.md"><img src="docs/assets/session-preview.png" alt="Session plan excerpt. Speed up CSV imports, compare two readers and save both timings for the same input." width="560"></a>
</p>

You can steer it from any chat in the same checkout:

| What you say | What happens |
|---|---|
| "Move BUFFER up." | The order changes. Jobs it depends on still come first. |
| "Finish this one and pause." | Running work may finish. Nothing new starts until you release the queue. |
| "Cancel BUFFER." | A waiting job is skipped. A running one stops and records what it measured. |
| "Use the same input for every timing." | Saved as a standing rule that every worker reads. |
| "What is running?" | The assistant reads the live status. |

For every command, run `node "$HOME/.claude/task-system/task.js" queue --help`.

## What is in this repository

| Location | Contents |
|---|---|
| [PROJECT_PLAN.md](PROJECT_PLAN.md) | Current decisions and planned work |
| [harness/](harness/) | The software the assistants load. On a PC that installed from this checkout, edits here are live. |
| [tools/redesign/](tools/redesign/) | Checks for the smaller version, including the [comparison with dev](tools/redesign/gate/README.md) |
| [tools/discern/](tools/discern/README.md) | Benchmarks that use model workers |
| [docs/](docs/) | Maintenance guide, examples and recorded results |
| [kept-data/](kept-data/MANIFEST.md) | Saved evidence, with where each file came from |
| [task_list/](task_list/) | This project's own records and queue |

Closed studies were removed on 23 December 2026. Read them at [revision 91d8576](https://github.com/jkind9/TaskSystemAudabilityHarness/tree/91d8576af38f3e5b1d27366615bd92f93693c140) or with `git show 91d8576:<path>`.
