# A smaller harness for everyday coding and long projects

**1 January 2027.** A user should be able to change direction, approve one part and hand the work to another model without repeating the brief. A fresh reader should be able to establish what was actually checked. A small fix should stay small.

**Objective.** Ship the smaller core harness to `dev` once it is shown to be safe, then to `main` after real use. Orchestration and specialist skills come later.

[Live order and holds](task_list/SESSION.md) · [Handover](HANDOVER.md) · [Resume orchestration](RESUME_ORCHESTRATION.md) · [Workflow](docs/workflow.md) · [Evaluation](docs/evaluation.md) · [Offline scorecard](docs/harness-investigation/build/offline-scorecard.md) · [Branches](docs/maintenance.md#branches)

## What belongs where

- **A. Minimal core.** One board for claims, file ownership, instructions, holds, evidence and recovery. Keep a short shared guide for Claude Code and Codex. Load the rest on demand. Leave the removed catalogue out.
- **B. Optional orchestration.** One lead can work alone, assign separate jobs, choose authorised models, check the joined result and resume after an interruption. Keep this outside A until it earns its cost.
- **C. Specialist skills.** Prompt-to-game is the worked example. It adds player actions, asset decisions, engine checks and human playtests to B. An ordinary export task should reuse the same routing, records and recovery with different checks.

ForestGame showed how a lead could protect approved work while assigning the river, fire and handover separately. It also exposed stale board summaries and contention for one editor. The small game trials found missing evidence could cause a redundant rebuild. These observations supply test cases. They do not establish a cost advantage or a winning provider.

## Where we stand

**Keep dev for now.** The smaller build is frozen at `e20cb62`. Its tests pass on Windows, macOS and Ubuntu. It is not installed anywhere.

**The comparison is on hold.** The runner works, but the [new practice projects](docs/harness-investigation/build/bigger-jobs.md) are too easy. All four sides got everything right, so only cost would be left to judge.

| Evidence | What it establishes | What remains open |
|---|---|---|
| Model-free comparison of `e20cb62` with old dev `c423e6b`, 30 December | It passes. The text to read fell from 5,952 to 3,530 tokens, and the limit is 3,571. | It measures reading, not results. |
| [Honest saves](docs/harness-investigation/build/trim-messages.md) and [checks that really ran](docs/harness-investigation/build/record-check.md) | `finish` names work it did not save. It can run the check itself and stays open if that fails. The suite gave 543 passed, 0 failed and 3 skipped. | Rare known limits are in the reports. |
| [Claims](docs/harness-investigation/build/exclusive-claims.md) | A second session is refused a claimed file, 6 of 6. | Some shell commands can still change a claimed file, as on dev. |
| [Installation check](docs/harness-investigation/build/validate-settings.md) | It passes on a clean install and fails when a client is not connected. | Some user files stay in the backup after an upgrade from dev and an uninstall. |
| [Trial of three sides](docs/harness-investigation/build/trial-run.md) | 15 of 15 sessions were valid, for 17.68 million tokens. The benchmark counts and grades correctly. Its [faults are repaired](docs/harness-investigation/build/bench-repair.md). | It names no winner. Helpers were switched off. |
| [Trials on bigger projects](docs/harness-investigation/build/bigger-jobs.md), 1 January | 16 of 16 sessions got every piece right, with helpers and a cut. Over four jobs the candidate used 1.37 times the tokens of one page of advice, and dev 1.44 to 1.61 times. | Four jobs name no winner. Long work in many sessions is untested. |
| [Early comparison](docs/harness-investigation/build/early-look.md) on `b7b0d04` | Equal 2.38 of 3 scores excluding one timeout. The smaller version used fewer tokens on four of eight metered pairs. | The [repeat](docs/harness-investigation/build/second-look.md) hit a usage limit. No saving is established. |
| [Conductor decision](docs/harness-investigation/build/trial-decision.md) | No live attempts or handoffs between providers ran. All three additions are left out. | Actual delegation and its cost per verified result |
| [Usage stops](docs/harness-investigation/build/billing-restart.md) | In simulation the Conductor and report reader stay stopped after a usage limit. | The blind reader still forgets a stop. |

Current dev is `90e0bd3`. Keep `c423e6b` fixed as the historical baseline.

## The shortest correct path to a decision

The main question is whether either harness beats one page of good advice. The [design](docs/harness-investigation/build/real-use.md) compares four sides: Claude Code as it comes, the same with [that page](docs/harness-investigation/build/real-use-instructions.md), dev `90e0bd3` and the frozen build. The jobs come from counted real use.

1. **Finish the test itself.** Complete the practice projects (`job-projects`), the runner that counts every helper's tokens (`team-test`) and the cut-off (`handover-test`). A fresh checker tests each. No model is used.
2. **One small run** (`first-run`). All four sides do each kind of job once. It shows that the counting, the messages, the cut and the marking work with real models, and what a job costs. It names no winner.
   **Done on 31 December, and it has to be repeated.** The [report](docs/harness-investigation/build/first-run.md) shows jobs that are too easy and too small to need helpers, and a cut that never came for stock. `run-repairs` mended the test. `bigger-jobs` and its trials showed that jobs of this kind cannot tell the sides apart.
   **Now:** the owner chooses the next kind of test (`relay-test`). Plain Claude alone must get 40 to 85% right on it before any comparison.
3. **Freeze one build** (`ci-suite`, then `core-freeze`). The tests must pass on Windows, macOS and Ubuntu for that exact commit.
4. **One overnight run** (`overnight-benchmark`). It waits for a test that passes that check. Its size and cap come from there. The rule was written before any result.
5. **Read the results blind and apply the rule** (`core-decision`). A second night runs only if a build is not settled.

**Why no step can go.** Without step 1 the token counts cannot be trusted. Without step 2 a fault would waste a whole night. Without step 3 the result belongs to no build. Without step 4 there is no comparison. Without step 5 we would know who won without a fair reading.

**What was taken off this path.** The readers for clear English, clear code and tracing (`clarity-measures`) can read the saved folders after the runs. They must be fixed before anyone sees an overnight result, but they do not hold up step 2. The analysis tasks are out, because they do not test the real use.

**What the owner does.** Push `candidate`. Choose the next kind of test and agree its cap.

**The older comparison.** `practice-again` and `second-look-2` compare only dev and the build. The lead recommends dropping them. Until the owner agrees, `core-decision` keeps its written rule and waits for them.

## After the decision

| Step | Queue items | State |
|---|---|---|
| Improve the frozen build | `shell-writes`, `codex-own-hooks`, `uninstall-restore` | After the freeze. Each changes the build, so the changed build needs its checks and a new freeze. |
| Package | `release-package`, `build-boards`, `release-review` | Install, upgrade, removal and a board move work on copies. The owner approves the board rehearsal. |
| Use it | `dev-trial`, then `main-release` | Ten real sessions without lost work, then publication. The owner approves each. |
| Try a cheap fresh review | `narrow-review` | After `core-decision`. Needs its own approval for a model run. |

**Ideas from Torashin's fork.** The fork is on the local branch `torashin-main` at `2b68399`. Do not merge it. A trial merge gives 41 conflicts, and the fork grew wider while this build got smaller. Three ideas are on the board: see files that shell commands write (`shell-writes`), undo an install that was cut off (`uninstall-restore`) and narrow reviews (`narrow-review`). A list of copied-in code that `finish` should not judge can wait until a project needs it. In the fork's one long mixed job its rules took 46 to 59 minutes, against 24 without them, and the code scored the same. That was one run each. It is a reason to keep the page of advice in our comparison.

**The queue skill.** Dev has a 1,618-word skill for running a queue. This build has the commands and no skill. Its cost has not been measured alone. If this build does worse on the team jobs, test it with and without a short guide before adding one.

`later-work` holds everything else: the full historical comparison (`freeze-check` and the `gate-*` items), the language, coding and dialogue studies, `workflow-build`, `specialist-test`, `routing-test`, `long-run`, `replay-audit`, `release-decision` and `post-review-flow`. The owner picks which to restart, with a new budget, after step 7. `trial-codex` uses an OpenAI model, so it no longer fits the owner's rule for tests.

## Decision rules

1. Never accept wrong work or a lost decision. Then compare fully metered cost per accepted outcome. Report language, maintainability and time separately. A model preference or file size cannot establish success on another measure.
2. Decide the core with `core-decision`. The frozen build must pass its suite, the static comparison and the installation check, and refuse a second writer. The rest of this rule covers the older comparison and stands until the owner agrees a new one. Every practice session must be accounted for. Each candidate coding session must close both items. The mean quick score may be at most 0.3 of 3 below dev, with no more raw tokens than dev. This small sample can show a problem. It cannot prove a saving. The [full comparison](tools/redesign/gate/README.md) and its limits stay unchanged for later use.
3. If proof is missing or disputed, retain development and name the smallest test that could settle it. If an optional feature fails, omit it and retest the smaller combination. Never average away a broken hold, overwritten work or false acceptance.
4. Keep the published build, live installation and live boards untouched. Record any required approvals separately. Packaging as a plugin and a separate review service remain future choices.

## Working copy

Run the board on one PC at a time. Start from `candidate` with Git, Node.js 22 and Python 3.11 or later. Use the installed task command on this machine. See [maintenance](docs/maintenance.md) for the distinction between a research build and the installed harness.

Create these copies only if absent. If present, check the branch, commit and edits first. Test one harness change at a time. Join several changes in a separate copy and check them together before `candidate`. Keep the starting copy unchanged.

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

- Follow the [standing rules](task_list/queue/RULES.md). Keep the reason, cost and limit for every essential check. Use Claude Haiku 5.5 and Sonnet 5.6 only for authorised model tests, and no OpenAI models. Test sessions may use the internet. Set a cap before each run. Every model run needs approval.
- While unattended, keep work to research, isolated experiments, documentation and visualisations. Live installation, a live move and merging to main require separate permission.
- Keep private inputs and credentials out of public records. Save reusable inputs under [kept-data](kept-data/MANIFEST.md). Keep every version.
- Keep production duplication checks. In the smaller build, file size warns and never blocks. The owner decided this on 23 December 2026. The installed rules still block in this checkout. Test behaviours and observed failures.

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
