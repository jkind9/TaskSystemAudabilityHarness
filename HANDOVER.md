# Handover · 30 December 2026

**Keep dev. The queue is paused for handover at the owner’s request.** Five offline rehearsals on `candidate` exposed faults in grading, ownership and billing. One repair now keeps DISCERN stopped after a simulated quota refusal. No benchmark calls ran. Project usage and cost remain unknown.

Only fresh owner direction on this PC can release the handover pause. The previous permission covered an earlier safety pause. Reading this file or the [resume prompt](RESUME_ORCHESTRATION.md) changes nothing. Check the [live board](task_list/SESSION.md) for newer decisions.

```powershell
$task = "$HOME/.claude/task-system/task.js"
git status --short --branch
git -C private/redesign-build status --short --branch
git -C private/redesign-build rev-parse HEAD
node $task queue status --full
node $task queue
```

Follow the [lead guide](ORCHESTRATOR.md), [plan](PROJECT_PLAN.md#order-of-work) and [standing rules](task_list/queue/RULES.md). Confirm a single PC and lead. Check workers, claims, drafts and uncommitted edits.

After fresh authorisation, verify the active pause still says “Handover pause of 30 December 2026”. If it differs, stop and check with the owner. Use `node $task queue release` for that pause alone. Keep [launch-controls](task_list/SESSION.md#launch-controls), all other holds, spending limits and original waits. Register with `node $task queue lane --mode unattended` and run `node $task next`. Verify prerequisite verdicts and committed files before dispatch. Leave claims to the assigned workers.

## Release position

Use the [full offline scorecard, task 251](docs/harness-investigation/build/offline-scorecard.md) at each assessment. Preserve the [snapshot through task 243](docs/harness-investigation/build/release-scorecard.md). Date later results separately. Prioritise auditability, factual reporting, actual operating cost and verified team results before further size cuts.

- **A · moderate confidence.** Retain core `019c080` for validation in `private/redesign-build`. The [suite](docs/harness-investigation/build/core-parity.md) passed 408 tests with two installation checks skipped. The scripted comparison passed 13 of 13. Estimated reading fell from 5,952 to 3,526 tokens. The [early model runs](docs/harness-investigation/build/early-look.md) used an older build. Actual savings remain unknown.
- **B · low confidence.** Keep orchestration separate. [Omit the three trial additions](docs/harness-investigation/build/trial-decision.md) and [both cross-provider routes](docs/harness-investigation/build/cross-routing.md). Haiku had no trial starts. Luna remains untested. Assign disjoint files and check claims manually.
- **C · low confidence.** Keep specialist skills experimental. Test [prompt-to-game and an ordinary export](docs/workflow.md) separately against B.

At [inventory](docs/harness-investigation/build/current-dev.md), dev `90e0bd3` and installed `0a32cfc` had the same tracked harness tree. Recheck both. The [original comparison](tools/redesign/gate/README.md) keeps `c423e6b` as historical dev. Require its static pass, audit and ADOPT verdict, the relevant [practical tests](docs/evaluation.md) and independent replay on the proposed release. Repeat affected checks after changes.

## What the offline work established

| Task | Finding and limit |
|---|---|
| [245 · Cost](docs/harness-investigation/build/cost-rehearsal.md) | Every controller restarted after a simulated quota refusal. The reader and Conductor also lost charges and resumed with incomplete usage. |
| [246 · Audit](docs/harness-investigation/build/audit-rehearsal.md) | All five decisions matched their committed evidence. Independent records of helper identity, work used and charges are missing. Keep the final blind audit separate. |
| [247 · Workers](docs/harness-investigation/build/practice-workers.md) | The Windows launcher would change shared permissions and lacks its Python kit. WSL lacks the pinned runner, catalogue and managed Python. Neither worker ran a job or produced a grade. |
| [248 · Public studies](docs/harness-investigation/build/practical-runner.md) | All 14 groups passed after two grading fixes. A correct paraphrase still lost credit. The scripts observed only actions through their own drivers. |
| [249 · Delegation](docs/harness-investigation/build/delegation-rehearsal.md) | The installed and isolated builds permitted a second writer in all 12 probes. The probes stopped before editing. The external grader caught all 12 broken joins. Consistently replacing a simulated job ID escaped detection. |
| [250 · DISCERN](docs/harness-investigation/build/quota-restart.md) | At `c4cdaab`, a bare restart after quota or incomplete usage started zero jobs. A cleared simulated retry counted both charges once. The [suite receipt](task_list/checks/250.json) records 89 passes, one skip and no failures. Only this offline repair was adopted. |

## First checks after release of the pause

1. [`report-evidence`](task_list/queue/report-evidence.md) uses public examples. Check each claim, limit and next action against the log. Leave unfamiliar wording unresolved until blind review. Test negation, invented passes and disagreement.
2. [`grader-file-probe`](task_list/queue/grader-file-probe.md) uses dummy files. Reproduce the readable file misclassified as blocked by a directory listing. Test readable, denied and missing paths. This check grants no worker clearance.

Both are offline. Follow the board for eligibility. The second check investigates the inconclusive worker result. Keep actual practice blocked.

## Before live runs

Require exclusive claims before a competing edit. Match each job and its returned work to independent host records. Verify the combined result, including actions outside the test drivers. Repair reader and Conductor restart accounting. Count every attempt, helper and outstanding reservation once. Real clients still lack a verified source of renewed allowance.

Verify the [private Windows kit and pinned WSL grader](docs/harness-investigation/build/practice-setup.md) without shared permission changes. [Bubblewrap 0.11.1](docs/harness-investigation/build/practice-isolation.md) passed a mock only. Check actual workers, four blocked paths, network denial and a readable control. Render only `file_backup` and `etl_pipeline`. Keep all eight reserved problems sealed.

Verify permission, clean profiles, allowance, isolation and complete usage accounting. The [benchmark plan](docs/harness-investigation/build/benchmark-plan.md) sets ceilings only. The [two historical pilots](docs/harness-investigation/build/practice-compat.md) stop new starts at their caps. Active jobs may take totals over. Stop on unknown costs or quota.

When cleared, `practice-again` and then `second-look-2` compare `c423e6b` with `2f06f5c`. Confirm the proposed 100 million coding cap from observed practice costs before freezing it. Keep the pilot revisions fixed. Report later build results separately.

## Boundaries

[Windows error 5](docs/harness-investigation/build/codex-lead-bug.md) occurred before Node ran. Individually approved commands let Codex complete three scratch items. Preserve approval settings.

Keep research reports and the board here. Research copies and raw logs stay under `private/`. Keep the frozen builds unchanged during comparisons. Product changes start in `Harness_Development-dev/harness` on `dev` under its own task board. Follow [maintenance](docs/maintenance.md). Leave the active checkout, installed harness and live boards in place.

Only Claude Haiku 5.5 and GPT-6 Luna are eligible for authorised benchmark runs. The historical build comparison uses Haiku. A clean Luna trial needs a separate sign-in. The optional review service remains on hold. The board rehearsal needs owner approval and a verified package. Installation, a live board move and merging to main each need separate approval. The resume prompt grants no authority to publish or deploy.

## Rebuild local inputs if needed

- See [working copy](PROJECT_PLAN.md#working-copy), [DISCERN setup](tools/discern/README.md#setting-up) and [coding grader](tools/discern/README.md#coding). Use disposable paths and preserve shared permissions.
- Reproduce the [four original trial versions](docs/harness-investigation/build/trial-versions.md) with `node tools/redesign/8-conductor/versions.cjs make 2f06f5c`. Keep new versions separate.
- The earlier [handover at c64275a](https://github.com/jkind9/TaskSystemAudabilityHarness/blob/c64275a/HANDOVER.md) lists the previous setup and detailed failure history. Use the current board for priority.
