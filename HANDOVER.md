# Handover · 30 December 2026

**Keep dev. The queue is paused and ready to start.** Its first job is `fix-validate`. The [plan](PROJECT_PLAN.md#order-of-work) gives the objective and the order. The [board](task_list/SESSION.md) is the live state. Only the owner can release the pause.

## What changed today

- **One repository, three branches.** `main` is the release, `dev` is in daily use and `candidate` holds the smaller harness and the research. See [branches](docs/maintenance.md#branches). Retired branches are kept as `archive/2026-12-30/` tags.
- **The smaller build is in `harness/` here.** The folded branch passed 408 tests with two skipped, and the comparison with `c423e6b` gave the same table as `019c080`.
- **The grader has its own copy of dev's checks** in `tools/discern/checks/`. Harness changes cannot alter it.
- **The queue can now reach a release.** Before, every item after the first two waited on a check that had failed or was never adopted.
- **The large accuracy run is parked**, with the other later studies, behind `later-work`.

## Start here

```powershell
$task = "$HOME/.claude/task-system/task.js"
git status --short --branch
git -C private/redesign-build status --short --branch
node $task queue status --full
node $task queue
```

Follow the [lead guide](ORCHESTRATOR.md) and [standing rules](task_list/queue/RULES.md). Check for other leads, claims, drafts and uncommitted edits. After the owner releases the pause, run `node $task queue release`, register with `node $task queue lane --mode unattended` and run `node $task next`.

## Known faults

- **Two writers.** Both builds warn about a second claim on the same file and then allow it. Until `exclusive-claims` passes, never give two workers the same file.
- **Installation check.** Repaired by `fix-validate` and `validate-settings`. It needs an install record and fails when a client is not connected. A user's own hook in `.codex/hooks.json` is still erased when the harness renders. `codex-own-hooks` covers that.
- **Restart billing.** The reader and Conductor forget a stop after a restart. The DISCERN controller, which runs the practice comparison, is repaired.

## Test workers on this PC

Task 247 found no worker kit, but it inspected another PC. Here `C:/tmp/h6` holds Python, rg and the client with the expected hash. WSL holds the pinned runner `de70a479` and catalog `9cd9ca3a`. WSL still lacks `~/scbench/bin/uv` and its managed Python. No isolation check has run here since. `workers-ready` covers both.

## What the offline work established

| Task | Finding and limit |
|---|---|
| [245 · Cost](docs/harness-investigation/build/cost-rehearsal.md) | Every controller restarted after a simulated quota refusal. The reader and Conductor also lost charges and resumed with incomplete usage. |
| [246 · Audit](docs/harness-investigation/build/audit-rehearsal.md) | All five decisions matched their committed evidence. Independent records of helper identity, work used and charges are missing. Keep the final blind audit separate. |
| [247 · Workers](docs/harness-investigation/build/practice-workers.md) | The Windows launcher would change shared permissions and lacks its Python kit. WSL lacks the pinned runner, catalogue and managed Python. Neither worker ran a job or produced a grade. |
| [248 · Public studies](docs/harness-investigation/build/practical-runner.md) | All 14 groups passed after two grading fixes. A correct paraphrase still lost credit. The scripts observed only actions through their own drivers. |
| [249 · Delegation](docs/harness-investigation/build/delegation-rehearsal.md) | The installed and isolated builds permitted a second writer in all 12 probes. The probes stopped before editing. The external grader caught all 12 broken joins. Consistently replacing a simulated job ID escaped detection. |
| [250 · DISCERN](docs/harness-investigation/build/quota-restart.md) | At `c4cdaab`, a bare restart after quota or incomplete usage started zero jobs. A cleared simulated retry counted both charges once. The [suite receipt](task_list/checks/250.json) records 89 passes, one skip and no failures. Only this offline repair was adopted. |

## Before any model run

Require passing isolation, complete usage records, a current allowance and the caps in the plan. Use Claude Haiku 5.5 or GPT-6 Luna only. Stop on unknown cost or a usage limit. Keep all eight reserved problems sealed. A clean Luna run needs a separate sign-in.

## Boundaries

Installing the smaller core, moving a live board and merging to `main` each need the owner's approval. Keep raw logs and private inputs under `private/`. Do not rewrite pushed commits, because reports cite their IDs.

The [previous handover at 85412b6](https://github.com/jkind9/TaskSystemAudabilityHarness/blob/85412b6/HANDOVER.md) has the detailed failure history and setup notes.
