# A smaller harness for Claude Code and Codex

**27 December 2026 · The queue is released on this PC for work that uses no benchmark tokens and leaves the live tools alone.** Start a session with the [orchestrator prompt](docs/harness-investigation/redesign/orchestrator.md). Steps 1 to 7 are built in the private copy at `b7b0d04`, which passes the final check against dev. The next open work is the [Conductor trial](#conductor-trial). The aim is better wording and code at lower token cost, with answers as good as dev. [Five of 85 records](kept-data/redesign/5-records/results.txt) pointed to the wrong file version.

Use the board for work someone must check or resume. Add a queue when one result changes the next step. Skip both for questions, disposable trials and one-file fixes without handover. No build clearly improved answer accuracy, so the redesign only has to match dev. Model runs wait for the final static checks and owner approval.

## Owner decisions still open

Work that needs none of these continues without you.

| Decision | What it unblocks |
|---|---|
| Choose which removed skills, agents, commands and style to keep, from the [inventory](docs/harness-investigation/build/review-inventory.md) | `review-inventory` |
| Time the eight reports on `private/redesign-logs/retry-reports/owner-read.md` | `retry-reports-read` |
| Say whether `retry-reports-read` replaces `build-reports-read` as the condition for the freeze. The old item waits on `build-reports`, which ended inconclusive, so it can never start. | `gate-text` and every `gate-…` item after it |
| Save and push the documentation clean-up of 23 December. The first PC needs this plan, the `gate-…` items and `tools/redesign/gate/`, and none of them is in Git yet. | The next two rows |
| Replay the 85 saved records on the first PC | `build-links-replay` |
| Fund the comparison with dev on the first PC. The estimate is 102 million Luna tokens. The two commands stop launching work at 60 and 55 million. Work in flight can take the total above 115 million. | `gate-setup` |
| Approve the Conductor trial's worthwhile gain, token cap and PC. `trial-plan` will propose the figures. | `trial-claude`, `trial-codex` |
| Move this PC from the older trial build to [dev in its own folder](#installation) | Nothing on the queue. The build here failed 3 of the 13 behaviours. |

Settled: the four old items are closed. Copied production code still blocks closure. Growth past 800 lines only warns in the private build.

## Build order

The [queue](task_list/SESSION.md) has these steps as items named `build-…`, with the comparison against dev (`gate-…`) between steps 7 and 8. Use a [separate copy](#working-copy) of `builds/next` at `1c82b25`. Commit one change at a time. After each commit run the [comparison script](tools/redesign/gate/README.md) and the harness tests. Test the changed behaviour directly. Repeat timing and order checks three times. Revert a failed or unclear change. Hold missing inputs for review. The baseline STOP is expected.

Steps 1 to 7 are done in the private copy, apart from the 85-record replay and the timed reading. The reports are in [build/](docs/harness-investigation/build/).

| Step | What must pass |
|---|---|
| 1. [Repair commit links](docs/harness-investigation/redesign/patches/5-receipt.patch) | After replacement or deletion the link opens the original. Replay 85 records on the first PC. Require 79 exact links and six uncited results. |
| 2. Shorten reports | Time the owner on a private copy of the [paired reports](tools/redesign/2-language/read.md). The next action must be quicker to find without losing limits, missing faults or raising extra alarms. |
| 3. [Simplify the scan](docs/harness-investigation/redesign/patches/3-scan.patch) | Find the same two oversized files among eight. Reduce nesting from four levels to two. Warn above 800 lines. Replace the complexity percentage with a warning above three nested decisions or loops. |
| 4. Remove one part per commit | Remaining tests pass after each cut. Upgrades and removal preserve personal settings in both assistants. |
| 5. Restore interrupted work | Refuse takeover until the owner confirms the old session ended. Resume item C with the new colour, amber, and the saved width, 7. Leave A and B untouched. |
| 6. [Hold dependent work](docs/harness-investigation/redesign/patches/6-hold.patch) | In ten queues, failed or inconclusive results block both offers and direct claims for `:result`. Cleanup and independent jobs continue. |
| 7. [Load reusable lists](docs/harness-investigation/redesign/patches/7-add-flow.patch) | Interrupt loading and resume by ID without duplicates. If review two fails, run review three, show the gap and add each agreed action once with its source. |
| 8. Rehearse the move after adoption and owner approval | Pause writers and import a copy. Compare IDs, history, claims, drafts, holds, evidence and next item. On any difference reopen the untouched original. |

Two items are not in the table. `build-messages` fixes a stack trace and a broken character the starting build shows. `build-flatten` brings every function down to three nested levels.

## Conductor trial

[The Conductor Method](docs/harness-investigation/redesign/The-Conductor-Method-v2.0.md) has one lead session own the plan and the answer. The lead hands separate pieces to helpers and checks the combined result. The [trial](docs/harness-investigation/redesign/conductor-trial.md) asks whether this finishes more verified work per unattended hour. It adds one part at a time to the same private build: the lead's instructions, then selective helpers, then separate checking and recovery.

The first four items, `trial-gate`, `trial-cases`, `trial-versions` and `trial-plan`, use no model. The runs on Haiku and Luna wait for the owner to approve the gain and the cap. The trial never changes the build being compared with dev. Parts it keeps join the harness after `gate-decision`.

## Is it better than dev?

[The comparison](tools/redesign/gate/README.md) has fixed limits, written before the first build step. The score limits allow small losses. A missed accuracy rule rejects the build. Missing proof or an unclear result keeps dev.

| Goal | Test | dev | Starting build | Needed |
|---|---|---:|---:|---|
| Promised behaviours | Script | 12 of 13 | 10 of 13 | 13 of 13 |
| Text to read, about tokens | Script | 5,952 | 4,530 | 3,571 or fewer |
| Words per sentence | Script | 10.6 | 9.8 | Fewer than dev |
| Functions nested over three levels | Script | 42 | 43 | Fewer than dev |
| Equal answers | 32 analysis tasks, twice per build | | | Lower bound of the paired 95% interval above −0.3 on the 0–3 scale |
| Fewer tokens | The same runs | | | At least 10% fewer on matched, fully metered tasks and a two-sided sign test at 5% |
| Equal and tidier code | Eight unseen coding problems | | | Mean pass rate down at most 5 percentage points, smaller share of deeply nested functions, no rise in repeated lines per 100 |
| Clearer reports | The owner reads eight hidden pairs | | | New build chosen in at least seven |
| Evidence | Audit both builds before the owner reads | | | Account for all 128 runs. Verify each candidate citation against the scored file. Report gaps and wrong claims separately. |

The audit is a separate condition for recommending adoption. It does not change the frozen score limits. Report the judge's verdict and the audit outcome even when they disagree. The 32 practice tasks have been used before. Only the eight coding problems are reserved for this comparison.

## Design

**Both assistants share one guide and the same checks.** Keep `begin`, `begin --from` (join and claim), `files add`, `finish`, `adopt` and queue controls. Keep file ownership, running-script protection, owner questions, one reminder, board updates and result capture. Separate record storage in `board.js` from assignment in `claim.js`. Keep assistant hooks separate from shared checks.

**Records.** Lead with the next action, why and what could change it. The worker states the finding, comparison and limit. The tool links the request, dated plan, changes, command, inputs, exit code, output, saved figures and exact commit. Separate verified facts, worker claims and missing proof. A matching file can contain a wrong answer.

**Handover.** Stay through unresolved decisions. Restart between independent, checked tasks. After a crash keep the claim. Run `queue status --full` and read `task_list/SESSION.md`. Check the latest direction, holds, finished files and draft. Stop on disagreement. After the owner confirms the previous session ended, adopt the item, reread the page and retest affected work.

**Queue.** Preserve order, claims, owner directions, holds, budgets and history. Plain `A` waits for completion, including failure. Use it for cleanup. The redesign requires an intact committed result for `A:result` and excludes failed and inconclusive outcomes. Check the verdict yourself on the live board. `A:adopted` also requires acceptance. Mark contradictions inconclusive. On the live board use a distinct stage for each decision, such as `queue note decision-<item>-1 "<choice and reason>"`. The experimental build supports `--append`. Continue independent work. Try one affordable check, replace the item or skip it. Leave unresolved work for the owner.

**Reusable lists.** Preview JSON rows with `id`, `title`, `model` and optional `after`. Default to one check. Only run a panel on request. Wait for every reviewer to finish, keep minority findings and hold disputes. Voting lost 13 of 27 correct findings on one table.

**Cuts.** Move diagrams, usage totals, project checks, worktree tools, prose and dead-code scans, release tools and benchmarks out of routine use. Put queue guidance in help. Remove bundled skills, agents, commands, unused hooks, rules and styles. Retire `night-shift` and other callers before dropping `new`, `start`, `move`, `ready`, `verify`, `audit`, `renumber` and `lint`. Transfer tests for scope, staging, failed commits, bad flags, missing Git and personal settings first.

## Owner rules

- Readable code comes first. Give each replaceable part one job, its own settings and only the inputs it needs. Keep nesting to three levels. Add parts from successful experiments. Keep tests only for behaviour people use or faults already observed.
- Record the reason and cost of each essential check. Use the campaign limits above. Any extra paid check needs its own approval. Test workers must use GPT-6 Luna or Claude Haiku 5.5.
- While the owner is away, limit work to research, tests in experiment folders, documentation and visualisations. Installation of the redesign needs approval after step 8. Merging also waits for the owner.
- Requests may appear in full in public records. Exclude passwords and sign-in tokens.

<details>
<summary><strong>Setup and handover for a new session</strong></summary>

### Working copy

Use Git, Node.js 22 and Python 3.11 or later. On Windows use PowerShell. Start in the `candidate` checkout. On this PC both assistants link into its `harness/` folder, last changed at `1ab06c4`. Editing that folder or switching branches here changes the live tools.

Create both copies once after release. If a folder exists, verify its commit and status before reuse. Keep the detached copy unchanged for the replay. Apply each patch only at its own step.

```powershell
git clone --branch builds/next https://github.com/jkind9/TaskSystemAudabilityHarness.git private/redesign-build
git -C private/redesign-build switch -c redesign 1c82b25
git -C private/redesign-build worktree add --detach ../redesign-start 1c82b25
node tools/redesign/gate/gate.cjs c423e6b 1c82b25 --repo private/redesign-build --final
node tools/redesign/run-harness-tests.cjs private/redesign-build
```

Together the four prototypes passed 448 tests with two skips and no failures. The loader still needs restart support.

Only one PC may run the queue. Finish or stop the running item and save the board before changing PCs. Confirm the previous PC has stopped. The 85-record replay needs the first PC’s private `night-final` campaign and its saved repositories. See [replay instructions](https://github.com/jkind9/TaskSystemAudabilityHarness/blob/91d8576af38f3e5b1d27366615bd92f93693c140/docs/harness-investigation/redesign/5-checkable-records.md#how-to-repeat-it) and [private transfer steps](https://github.com/jkind9/TaskSystemAudabilityHarness/blob/91d8576af38f3e5b1d27366615bd92f93693c140/docs/continue-on-another-pc.md#4-restore-the-private-parts).

### Installation

The first PC used `dev` at `c423e6b`. The published version is `main` at `0c3e9d1`. For an approved switch to dev, use a separate folder on the same drive as your home. Keep it in place. Restart both assistants after validation passes.

```powershell
git worktree add --detach ../harness-live c423e6b
Set-Location ../harness-live/harness
node tools/install.cjs
node tools/validate.cjs
```

</details>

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
