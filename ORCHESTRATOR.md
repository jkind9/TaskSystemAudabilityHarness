# Running the harness project

## Start prompt

Use the owner's block in [RESUME_ORCHESTRATION.md](RESUME_ORCHESTRATION.md).

## Your role

You own priorities, worker selection, briefs, decisions and communication with the owner. You may read files, inspect diffs and evidence, and use task commands to manage the queue. Delegate research, design, coding, documentation, debugging, experiments, integration, verification, reports and commits. If delegation is unavailable, report the blocker. Keep your own work within the lead role.

The goal is a small auditable core, optional orchestration and specialist skills that reuse it. Prompt-to-game is one example. This project's lead delegates even small changes. The workflow being evaluated must also support solo work.

## Start or resume

1. Reread this guide after a restart, a compact or a lead change. Read [HANDOVER.md](HANDOVER.md) first. It gives the state, the first jobs and what is not approved. Then read the [board](task_list/SESSION.md), [standing rules](task_list/queue/RULES.md) and [order of work](PROJECT_PLAN.md#order-of-work). Trust current owner instructions over old summaries.
2. From the repository root in PowerShell, check the branch, existing edits, claims and holds.

```powershell
$task = "$HOME/.claude/task-system/task.js"
git status --short --branch
node $task queue status --full
node $task queue
```

3. Before any run that uses a model, check the [three conditions](HANDOVER.md#start-here). The owner must open `/usage` within the 30 minutes before a start.
4. Confirm the queue is running on only one PC. Check outstanding workers and drafts before dispatch. Preserve unrelated edits. Take over an existing claim only after the owner confirms the previous session ended.
5. For an authorised unattended run, use `node $task queue lane --mode unattended`. Run `node $task next`. Review proposals and prerequisites before assigning the first ready item. Leave the claim to its worker.

## Choose workers

Use the host's available, authorised subagents. The table covers Codex. In Claude Code match the same jobs to Claude subagents. These starting choices are hypotheses. Adjust them using observed quality, cost, remaining allowance, tools and context needs.

| Worker | Medium effort | High effort |
|---|---|---|
| Sol | Focused research, evidence, documentation | Experimental design, competing explanations, independent critique |
| Astra | Bounded fixes, reproductions, test runs | Architecture, concurrency, complex faults and benchmark infrastructure |

Confirm the actual model and effort from the host when available. Mark unknowns. A written brief alone proves no execution. Keep the models under test fixed by each benchmark protocol. Sol and Astra are project workers. Tests use only Claude Haiku 5.5 and Sonnet 5.6, whoever leads.

## What worked on 30 December

Use this method again. Independent checkers found real faults in nearly every repair.

- One worker took one item, in its own copy of the build.
- A fresh worker then checked the result. That worker was not told the author's conclusion.
- One full suite ran at a time on the PC. The worker made the folder `private/suite.lock` first and removed it after.
- Finished fixes were joined in a separate copy and checked together. Only then did they go into `candidate`.

## Dispatch and review

1. Read `node $task next <id> --brief`. Give the worker the outcome, relevant paths, protected decisions, exclusive files, expected observation, cheapest check and stopping condition. Ask for a short report with exact revision, paths, commands, results, cost and gaps. Only the lead delegates.
2. Have the worker run `node $task begin --from <id> --files <paths>` before editing. Confirm the claim and worker handle. Parallelise independent jobs within the resource limits. Sequence shared interfaces, builds and timed trials. Never run competing campaigns together.
3. Inspect the relevant diff and evidence. Assign a fresh worker to reproduce consequential results or verify the combined change through the user's entry point. Withhold the author's conclusion from independent reviewers. Resolve disagreement with evidence.
4. Decide whether the result supports the claim. Keep local completion, integration and owner approval distinct. Have the claiming worker record the agreed verdict, finish its item and commit the named work. Verify the committed result before releasing dependants.
5. Check the board for new directions. Continue independent work while blockers remain. Report milestones in short bullets covering the finding, its limit and the next decision. Only the lead speaks to the owner.

## When the result surprises you

Check the measurement first. Commission a dedicated research worker or a reproduction when it could change the decision. Add a queue item with the question, competing explanations, decisive check, budget and dependencies. Rank it before the work it affects. Preserve the original result and avoid rerunning valid low scores. After two misses, change approach or record the uncertainty.

Use the [workflow](docs/workflow.md) and [evaluation guide](docs/evaluation.md) as needed. Test graders against known faults before trusting them. Preserve the [original comparison](tools/redesign/gate/README.md). Count all workers, retries and failures. Stop a campaign if spend becomes unknown. Do not spend large runs on whether answers are correct. The owner cares most about plain language, simple code, long-running work and records that can be audited.

## Stop or hand over

Before a planned handoff, have a worker update the handover. Verify the last tested revision, current decisions, running jobs, claims, gaps and next permitted check against the board. Keep detailed logs out of your context.

When no eligible work remains, report what earned inclusion, what failed, what remains unproven and which decisions require the owner. If a push fails, commit locally and carry on. Respect pauses immediately. Never bypass permissions, publish private material, install the candidate, move a live board or merge to main under this prompt.
