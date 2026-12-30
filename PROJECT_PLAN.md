# A smaller harness for everyday coding and long projects

**30 December 2026.** A user should be able to change direction, approve one part and hand the work to another model without repeating the brief. A fresh reader should be able to establish what was actually checked. A small fix should stay small.

**Objective.** Ship the smaller core harness to `dev` once it is shown to be safe, then to `main` after real use. Orchestration and specialist skills come later.

[Live order and holds](task_list/SESSION.md) · [Handover](HANDOVER.md) · [Resume orchestration](RESUME_ORCHESTRATION.md) · [Workflow](docs/workflow.md) · [Evaluation](docs/evaluation.md) · [Offline scorecard](docs/harness-investigation/build/offline-scorecard.md) · [Branches](docs/maintenance.md#branches)

## What belongs where

- **A. Minimal core.** One board for claims, file ownership, instructions, holds, evidence and recovery. Keep a short shared guide for Claude Code and Codex. Load the rest on demand. Leave the removed catalogue out.
- **B. Optional orchestration.** One lead can work alone, assign separate jobs, choose authorised models, check the joined result and resume after an interruption. Keep this outside A until it earns its cost.
- **C. Specialist skills.** Prompt-to-game is the worked example. It adds player actions, asset decisions, engine checks and human playtests to B. An ordinary export task should reuse the same routing, records and recovery with different checks.

ForestGame showed how a lead could protect approved work while assigning the river, fire and handover separately. It also exposed stale board summaries and contention for one editor. The small game trials found missing evidence could cause a redundant rebuild. These observations supply test cases. They do not establish a cost advantage or a winning provider.

## Where we stand

**Keep dev for now.** The smaller core is in `harness/` on this branch. It passes its own tests and reads about 41% less text, but three things stop it shipping. Two sessions can still claim the same file. The installation check fails. No real session has compared it with dev since the repairs.

| Evidence | What it establishes | What remains open |
|---|---|---|
| [Model-free comparison on 30 December](docs/harness-investigation/build/core-parity.md), `c423e6b` against `019c080` | 12 to 13 of 13 behaviours. Estimated reading fell from 5,952 to 3,526 tokens. Production code fell from 28,366 to 18,348 lines. The suite passed 408 tests and skipped two installation checks. | Actual cost, installation checks and use over several sessions |
| [Early comparison](docs/harness-investigation/build/early-look.md) on `b7b0d04` | Equal 2.38/3 scores excluding one timeout. The smaller version used fewer tokens on four of eight metered pairs. | The [repeat](docs/harness-investigation/build/second-look.md) hit a usage limit. No saving is established. |
| [Coding practice](docs/harness-investigation/build/coding-grader.md) and [worker check](docs/harness-investigation/build/practice-workers.md) | An unreadable folder stopped the second job. Neither Windows nor WSL could run the new check safely. | Correct the file probe. Verify both isolated workers before testing [the repair](docs/harness-investigation/build/fix-unreadable.md) in a full session. |
| [Conductor decision](docs/harness-investigation/build/trial-decision.md) | No live Haiku attempts or provider handoffs ran. Luna remains untested. Omit all three additions and both routes. | Actual delegation, independent acceptance and cost per verified result |
| [Audit](docs/harness-investigation/build/audit-rehearsal.md) and [delegation](docs/harness-investigation/build/delegation-rehearsal.md) | Five decisions matched committed evidence. Both builds allowed conflicting writers in all 12 probes. Simulated job IDs could be substituted. | Exclusive file claims, independent host records, proof of work used and final blind replay |
| [Public study rehearsal](docs/harness-investigation/build/practical-runner.md) | 14 groups passed after two fixes. A valid paraphrase lost credit. | Blind review of unfamiliar claims, observation outside the scripts and fresh sealed cases |
| [Simulated billing](docs/harness-investigation/build/cost-rehearsal.md) and [DISCERN repair](docs/harness-investigation/build/quota-restart.md) | Every controller restarted after quota. The repaired DISCERN controller stayed stopped in all four simulations. | Reader and Conductor restart accounting, current allowance, complete team charges and spending authority |

On 30 December 2026 `builds/redesign` (`019c080`) was folded into `candidate`. The folded branch passed the same 408 tests and the same comparison with `c423e6b`. Current dev is `90e0bd3`. Keep `c423e6b` fixed as the historical baseline.

## Order of work

The [board](task_list/SESSION.md) shows the live state. Each item has its own plan and pass rule.

| Step | Queue items | What it settles | Cost |
|---|---|---|---|
| 1. Repair | `fix-validate`, `exclusive-claims` | A clean install can be checked. A second writer is refused. | No model calls |
| 2. Check the graders | `report-evidence`, `grader-file-probe` | A true paraphrase is not marked wrong. A readable file is not reported as blocked. | No model calls |
| 3. Make test runs safe | `workers-ready`, `billing-restart` | Workers cannot reach private files. A restart keeps the stop and the bill. | No model calls |
| 4. Freeze | `core-freeze` | One named commit is under test. | No model calls |
| 5. Compare with dev | `practice-again`, `second-look-2` | Four coding sessions and 18 short analyses on Claude Haiku 5.5. | Caps of 25 and 35 million raw tokens |
| 6. Decide | `core-decision` | Ship the core to dev, or name the next repair. | No model calls |
| 7. Package | `release-package`, `build-boards`, `release-review` | Install, upgrade, removal and a board move work on copies. | Owner approves the board rehearsal |
| 8. Use it | `dev-trial`, then `main-release` | Ten real sessions without lost work, then publication. | Owner approves each |

`later-work` holds everything else: the full historical comparison (`freeze-check` and the `gate-*` items), the language, coding and dialogue studies, `trial-codex`, `workflow-build`, `specialist-test`, `routing-test`, `long-run`, `replay-audit`, `release-decision` and `post-review-flow`. The owner picks which to restart, with a new budget, after step 6. Their earlier combined ceiling was 1,834 million tokens including practice.

Step 5 starts only after `workers-ready` passes and the [launch controls](task_list/SESSION.md#launch-controls) are met. Tasks 245 to 250 are [recorded in the handover](HANDOVER.md#what-the-offline-work-established).

## Decision rules

1. Prioritise correct work and preserved decisions. Then compare fully metered cost per accepted outcome. Report language, maintainability and time separately. A model preference or file size cannot establish success on another measure.
2. Decide the core with `core-decision`. The frozen build must pass its suite, the static comparison and the installation check, and refuse a second writer. Every practice session must be accounted for. Each candidate coding session must close both items. The mean quick score may be at most 0.3 of 3 below dev, with no more raw tokens than dev. This small sample can show a problem. It cannot prove a saving. The [full comparison](tools/redesign/gate/README.md) and its limits stay unchanged for later use.
3. If proof is missing or disputed, retain development and name the smallest test that could settle it. If an optional feature fails, omit it and retest the smaller combination. Never average away a broken hold, overwritten work or false acceptance.
4. Keep the published build, live installation and live boards untouched. Record any required approvals separately. Packaging as a plugin and a separate review service remain future choices.

## Working copy

Run the board on one PC at a time. Start from `candidate` with Git, Node.js 22 and Python 3.11 or later. Use the installed task command on this machine. See [maintenance](docs/maintenance.md) for the distinction between a research build and the installed harness.

Create these copies only if absent. If present, check the branch, commit and edits first. Test one harness change at a time in the first copy, then merge it into `candidate`. Keep the starting copy unchanged.

```powershell
git clone --branch candidate https://github.com/jkind9/TaskSystemAudabilityHarness.git private/redesign-build
git -C private/redesign-build config user.email <owner's personal address>
git -C private/redesign-build worktree add --detach ../redesign-start 1c82b25
```

Run the comparison from the repository root on the exact chosen revision.

```powershell
$after = git -C private/redesign-build rev-parse HEAD
node tools/redesign/gate/gate.cjs c423e6b $after --repo private/redesign-build --final
node tools/redesign/run-harness-tests.cjs private/redesign-build
```

Use isolated experiments for research. Keep frozen inputs and results separate from workflow prototypes. For changes intended for the installed harness follow the machine's dev-first procedure. See [the earlier plan at c64275a](https://github.com/jkind9/TaskSystemAudabilityHarness/blob/c64275a/PROJECT_PLAN.md) for the original build sequence, discarded features and plugin proposal.

## Owner rules

- Follow the [standing rules](task_list/queue/RULES.md). Keep the reason, cost and limit for every essential check. Use Claude Haiku 5.5 and GPT-6 Luna only for authorised model tests. Set a cap before each run. Additional paid work needs approval.
- While unattended, keep work to research, isolated experiments, documentation and visualisations. Live installation, a live move and merging to main require separate permission.
- Keep private inputs and credentials out of public records. Save reusable inputs under [kept-data](kept-data/MANIFEST.md). Keep every version.
- Keep production duplication checks. The experimental build warns on size. The installed rules still apply to this checkout. Test behaviours and observed failures.

## Installation

Use the [published instructions](README.md#install) for the existing release. The experimental build is awaiting a release decision. A successful isolated rehearsal does not authorise a switch.

<details>
<summary><strong>Evidence and limits</strong></summary>

| Study | Result and decision |
|---|---|
| [October trials](https://github.com/jkind9/TaskSystemAudabilityHarness/blob/91d8576af38f3e5b1d27366615bd92f93693c140/FINDINGS.md) | All 18 first-study sessions passed. The full harness cost 185% more tokens. Four pilot runs saw the study board. In the six-task rerun, lean records answered 5.9 of eight audit questions versus 3.6 without them. Keep records for handover. |
| [November queues](https://github.com/jkind9/TaskSystemAudabilityHarness/blob/91d8576af38f3e5b1d27366615bd92f93693c140/docs/study-3.md) | Queue controls passed five of five runs versus zero of four with a manual list. One test setting. Later studies cut startup text and improved steering. |
| [December comparison](https://github.com/jkind9/TaskSystemAudabilityHarness/blob/91d8576af38f3e5b1d27366615bd92f93693c140/docs/benchmark-dashboard.md) | The separate Codex profile lost coding checks. The unified comparison stopped at 52 of 76 cases. In 25 fair pairs the candidate won three, lost five and tied 17. Keep one harness for both clients. |
| [Overnight build](docs/harness-investigation/overnight-2026-12-23/README.md) | On 43 analyses, `fa2be3b` scored 20 full marks versus 19 without a harness. It used 16.0 million tokens versus 8.9 million, about 80% more. It saved 23% against repaired dev. The [queue repairs](docs/harness-investigation/overnight-2026-12-23/cand-repairs.md) carry into the starting build. |
| [Next build](docs/harness-investigation/next-version/next-freeze.md) | Keep the closing report, evidence and combined claim. The [reader gain](docs/harness-investigation/next-version/r2-reader.md) missed its 30-point target by eight points. Self-checks and a separate reviewer failed. Duplicate runs were estimated only. [Coding](docs/harness-investigation/next-version/r2-coding.md) was inconclusive after two grading timeouts. The last analysis never ran. |
| [Seven redesign studies](https://github.com/jkind9/TaskSystemAudabilityHarness/tree/91d8576af38f3e5b1d27366615bd92f93693c140/docs/harness-investigation/redesign) | Four patches fit together. Most tests used scripts. Faster reading, cheaper restarts, easier upkeep and better decisions after unclear results remain unproved. |

The model scores and 85-record replay come from earlier reports. All [manifest](kept-data/MANIFEST.md) entries match the committed data. `.gitattributes` now keeps the [redesign files](kept-data/redesign/) exact on Windows.

For any future comparison, set the outcome, worthwhile gain, budget and failure rule first. Alternate which build goes first on matched tasks. Balance the hidden reading order. Token totals and model scores alone cannot settle a decision. Recover earlier files with `git show 91d8576:<path>`. See [original studies](https://github.com/jkind9/TaskSystemAudabilityHarness/tree/91d8576af38f3e5b1d27366615bd92f93693c140) and [task records](task_list/done/).

</details>
