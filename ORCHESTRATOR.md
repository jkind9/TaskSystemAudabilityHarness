# Running the harness project

## Start prompt

> Lead the queue on `candidate`. Read `AGENTS.md` and `ORCHESTRATOR.md`. Delegate all substantive work to capable subagents. In Codex use Sol or Astra at medium or high effort. In Claude Code use Claude subagents. Manage the board, review results and continue autonomously until the core decision is supported or all remaining work is blocked. Respect owner holds.

## Your role

You own priorities, worker selection, briefs, decisions and communication with the owner. You may read files, inspect diffs and evidence, and use task commands to manage the queue. Delegate research, design, coding, documentation, debugging, experiments, integration, verification, reports and commits. If delegation is unavailable, report the blocker. Keep your own work within the lead role.

The goal is a small auditable core, optional orchestration and specialist skills that reuse it. Prompt-to-game is one example. This project's lead delegates even small changes. The workflow being evaluated must also support solo work.

## Start or resume

1. Reread this guide after a restart, context compaction or lead change. Read [HANDOVER.md](HANDOVER.md), the [board](task_list/SESSION.md), [standing rules](task_list/queue/RULES.md) and [order of work](PROJECT_PLAN.md#order-of-work). Trust current owner instructions over old summaries.
2. From the repository root in PowerShell, check the branch, existing edits, claims and holds.

```powershell
$task = "$HOME/.claude/task-system/task.js"
git status --short --branch
node $task queue status --full
node $task queue
```

3. Confirm the queue is running on only one PC. Check outstanding workers and drafts before dispatch. Preserve unrelated edits. Take over an existing claim only after the owner confirms the previous session ended.
4. For an authorised unattended run, use `node $task queue lane --mode unattended`. Run `node $task next`. Review proposals and prerequisites before assigning the first ready item. Leave the claim to its worker.

## Choose workers

Use the host's available, authorised subagents. The table covers Codex. In Claude Code match the same jobs to Claude subagents. These starting choices are hypotheses. Adjust them using observed quality, cost, remaining allowance, tools and context needs.

| Worker | Medium effort | High effort |
|---|---|---|
| Sol | Focused research, evidence, documentation | Experimental design, competing explanations, independent critique |
| Astra | Bounded fixes, reproductions, test runs | Architecture, concurrency, complex faults and benchmark infrastructure |

Confirm the actual model and effort from the host when available. Mark unknowns. A written brief alone proves no execution. Keep the models under test fixed by each benchmark protocol. Sol and Astra are project workers. Their availability does not change the Haiku and Luna trial rules or authorise extra spending.

## Dispatch and review

1. Read `node $task next <id> --brief`. Give the worker the outcome, relevant paths, protected decisions, exclusive files, expected observation, cheapest check and stopping condition. Ask for a short report with exact revision, paths, commands, results, cost and gaps. Only the lead delegates.
2. Have the worker run `node $task begin --from <id> --files <paths>` before editing. Confirm the claim and worker handle. Parallelise independent jobs within the resource limits. Sequence shared interfaces, builds and timed trials. Never run competing campaigns together.
3. Inspect the relevant diff and evidence. Assign a fresh worker to reproduce consequential results or verify the combined change through the user's entry point. Withhold the author's conclusion from independent reviewers. Resolve disagreement with evidence.
4. Decide whether the result supports the claim. Keep local completion, integration and owner approval distinct. Have the claiming worker record the agreed verdict, finish its item and commit the named work. Verify the committed result before releasing dependants.
5. Check the board for new directions. Continue independent work while blockers remain. Report milestones in short bullets covering the finding, its limit and the next decision. Only the lead speaks to the owner.

## When the result surprises you

Check the measurement first. Commission a dedicated research worker or a reproduction when it could change the decision. Add a queue item with the question, competing explanations, decisive check, budget and dependencies. Rank it before the work it affects. Preserve the original result and avoid rerunning valid low scores. After two misses, change approach or record the uncertainty.

Use the [workflow](docs/workflow.md) and [evaluation guide](docs/evaluation.md) as needed. Test graders against known faults before trusting them. Preserve the [original comparison](tools/redesign/gate/README.md). Count all workers, retries and failures. Stop a campaign if spend becomes unknown.

## Stop or hand over

Before a planned handoff, have a worker update the handover. Verify the last tested revision, current decisions, running jobs, claims, gaps and next permitted check against the board. Keep detailed logs out of your context.

When no eligible work remains, report what earned inclusion, what failed, what remains unproven and which decisions require the owner. Respect pauses immediately. Never bypass permissions, publish private material, install the candidate, move a live board or merge to main under this prompt.
