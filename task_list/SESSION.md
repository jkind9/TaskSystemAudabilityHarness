# Queue session

<!-- task.js plan: start -->
## Project goal

14 December 2026 · Proposed candidate programme · Paused before development

## In plain English

The repaired version passed its checks in a separate copy. The shared installation still uses older files and main still needs review. Once both are verified, test whether shorter replies save tokens on work that is just as complete and easy to check. Keep the previous version if a change loses a result, hides a failure or makes the proof harder to find.

## Session target

Review this proposal only. No candidate branch has been created. The recommended first decision after Release 120 is whether to run cards 01–04, including one comparison of full and short logs. Stop at the end of the approved scope.

## Done looks like

The owner can see the order, costs and reasons to stop. The planning board remains paused. The eventual decision requires better ordinary coding and queue work in both Codex and Claude, measured separately.

## Order and estimated cost

Open a number for the experiment, commands and acceptance test. All times are planning estimates for one person working in order. They cover local preparation, checks and evidence. They exclude Release 120, the wait for approvals, human reading studies and live runs.

| Work in order | Cards | Minutes | Needs | Decision |
|---|---|---:|---|---|
| Establish a fair baseline | [01](queue/p01-base.md) · [02](queue/p02-meter.md) · [03](queue/p03-grade.md) | 90 | Verified release and approval | Identical copies agree after a label swap. Known usage and scoring traps all give the expected result. |
| 1. Shorten tool output | [04](queue/p04-logs.md) | 45 | Accepted controls | Recover every decisive fact, including a late failure. Detect stale proof. Count all retrievals. |
| 2. Load, reuse and recover context | [05](queue/p05-guide.md) · [06](queue/p06-matrix.md) · [07](queue/p07-reuse.md) · [08](queue/p08-restore.md) | 135 | Log comparison | Isolate instruction length, then compare all four layouts. Zero unchanged board bytes. Restore every current restriction before acting. |
| 3. Improve ordinary coding | [09](queue/p09-callers.md) · [10](queue/p10-proof.md) · [11](queue/p11-english.md) | 105 | Recovery result | Preserve both callers, reject empty proof, catch the planted fault and explain the limit. No extra step for one-file work. |
| 4. Improve queues and handover | [12](queue/p12-order.md) · [13](queue/p13-handoff.md) | 85 | Coding results | Both commits precede review in either order. One durable result after retry. A fresh reader gets all eight facts. |
| 5. Choose a model explicitly | [14](queue/p14-task.md) · [15](queue/p15-stage.md) | 70 | Handover result | Prove assignment on one task before extending it to stages. Every unsupported choice holds with a reason. |
| 6. Combine independent reviews | [16](queue/p16-reviews.md) · [17](queue/p17-actions.md) · [18](queue/p18-value.md) | 125 | Accepted stage assignment | Same packet, two separate simulated reviews, verified actions and visible dissent. Compare six ways to spend the review budget. |
| 7. Simulate automatic choice | [19](queue/p19-eligibility.md) · [20](queue/p20-allowance.md) · [21](queue/p21-routing.md) | 110 | Review result and accepted task assignment | Check capability before cost and allowances. Require more verified completions within budget with no weaker proof or unauthorized switch. Keep this off. |
| 8. Prepare independent comparison | [22](queue/p22-combine.md) · [23](queue/p23-audit.md) | 100 | Individual results | Remove each change in turn. Freeze the smallest supported set. Validate scoring on substitutes and leave final families unseen. |
| Later live decisions | [24](queue/p24-screen.md) · [25](queue/p25-confirm.md) | Separate | Independent approval and cap for each | Screen first. Confirm only if the screen passes and the sample can answer the question. |

**First block** totals 135 minutes. **All 23 offline cards** total 865 minutes (14 h 25 min). Allowing 95 minutes for retries gives 16 hours. The offline allowance is zero billable calls and zero provider spend. These are proposed time budgets, not observations. Record actual time and revise estimates after card 04.

## Release check on 14 December 2026

The [release board](../../release-120/docs/tasks/SESSION.md) shows eight adopted results and two waiting. Its hold reads “Hold deployment while they work.” [Qualification](../../release-120/Reports/r08.md) identifies product `88db08d860fbde9c946de42a47d8099229121fcf` and harness tree `c7b2115cccfac037ed356150279a97385659296e`. The [log](../../release-120/Reports/r08-tests.txt) records 415 passes and two skips. Both skips passed separately. All eight result hashes and Git blobs match the ledger. Both assistant links point to the maintained checkout, detached at `19a7656`. Its tracked harness files match dev `c423e6bfdc340fa17f584050b0f4f4b2425f33fe` with tree `b274ab2d6148f3c4a2dc8ddd69624e7bd5b544b8`. The qualified repair changes 35 files. Main `0c3e9d11129bc9ce8af84af6154872b9e42d2042` trails dev by 45 commits. The [proposed comparison](../../release-120/Reports/main-review.md) covers 46 commits and 315 paths, including private records and archives. Both r09 and r10 reports are absent. No base chosen.

## What must happen before a branch exists

1. **Deployment remains on hold.** The [release session](../../release-120/docs/tasks/SESSION.md) needs a quiet boundary and separate release authority. Require a committed r09 report and ledger entry matching the qualified product, installed dev branch, actual links, rendered instructions, validation and both fresh examples with In plain English. Check unresolved work and preserve all edits. This plan gives no release authority.
2. **Main needs a separate decision.** Review the complete [proposed difference](../../release-120/Reports/main-review.md) including the earlier private material. Require approval of the exact endpoints and a committed r10 report with repeated checks. Verify ancestry and matching harness trees. Reopen review on drift.
3. **Verify again before branching.** In the maintained checkout read `git branch --show-current`, `git rev-parse HEAD dev dev:harness main main:harness`, `git diff --exit-code dev -- harness`, `git status --short -uall -- harness` and `git merge-base --is-ancestor dev main`. Reconcile those outputs with the two reports, results, actual installation and holds. Stop on any unexplained difference.
4. **After approval only**, use the full deployed dev ID for a new independent clone. From a clean parent with the verified values in PowerShell run `git clone --no-local --no-checkout --single-branch --branch dev $maintained $fresh`, check `git -C $fresh rev-parse dev`, then `git -C $fresh remote remove origin` and `git -C $fresh switch -c candidate/fixed-$shortDev $deployedDev`. Require a new unused path, matching initial commit and tree, clean tracked files, no remote, no linked product files and no shared object store. Leave the old candidate at `054c56c` and Overnight 119 untouched.
5. **Keep this copy as the proposal.** In the fresh clone use an empty `docs/tasks` board. Leave inherited `task_list` alone. Use the verified CLI to create a paused queue from the approved plan, rules and cards. Check ranks, explanations, costs, waits and permitted scope against this copy. Retain every later hold. Do not import old journals, claims, lanes or release work. Remove only the first wait and setup pause when the conditions and approval actually match. If approval ends at 04, put an owner wait on 05 before starting.

## How to run a single offline card

- Check status and ownership before each claim. Require a committed result for each `:result` link. An adverse result can inform an independent test. It cannot justify using the rejected change. A link ending in `:adopted` requires the prerequisite to pass. Stop at a failed prerequisite or an unresolved safety issue.
- Freeze the contract, expected failure, valid alternative, tool access, time, model and evidence obligations. Use clean disposable homes and projects outside Git for plain-folder checks. Measure fixed dev first. Test one small change, rerun the same controls and record the difference. Keep unchanged dev when it already solves the problem.
- The `study/*.test.cjs` names on the cards are proposed offline tests. Reuse a matching test first. Keep new tests and private answers outside delivered product files. Use the commands from the experiment root. Run existing tests on the corresponding frozen copy. Keep study-only commands out of the installed harness.
- For each product change run `git diff --check`. From that isolated harness with ECC_TASK_FLOW unset run `node tools/render.cjs`, `node --test --test-concurrency=4 --test-reporter=spec task-system/tests/*.js scripts/hooks/tests/*.js` with both file lists expanded, then `node tools/validate.cjs`. Repeat skipped version tests in the separate tagged history fixture as in [r08](../../release-120/Reports/r08.md). No missing check counts as a pass.
- Record baseline and changed hashes, exact commands, expected and actual outcomes, counts, omissions, time, accessible proof, caveats and removal test. Use a separate local commit per change, with its task, receipt and evidence. A fresh reader must reproduce it. Preserve outputs used later under `kept-data/` with SHA-256, creation command and reader in its manifest. Never overwrite a previous input.

## How an independent comparison would decide

**No live work is approved.** The proposed screen uses eight pairs across two clients and two modes. Sixteen serial attempts at five minutes allow 80 worker-minutes, plus up to two controller hours before grading. No stock arm, retries, automatic routing or added reviewers. Stop on a safety, meter or budget failure. Require eight usable pairs, zero essential losses and at least one targeted gain.

**Confirmation starts with a power calculation.** Twelve unseen families per client and mode, three repeats and two versions give 288 attempts or 24 worker-hours at the same limit. Reserve at least a third of families untouched. The final size depends on pilot variation. Both prices remain unknown until model versions, rates, allowances and a hard cap are agreed. Separate trials must establish real routing and review value.

**Quality comes first.** Use 10,000 paired resamples of whole families, equal family weights, repeats together and simultaneous one-sided bounds at 5% total error. In each client and mode require lower bounds above −3 percentage points for correctness, delivery and independent reconstruction. Delivery or reconstruction must gain at least 5 points with a positive lower bound. The other must show no observed loss. Require at least 90% blind agreement on key facts before adjudication and zero material disputes left open. Both readers must find the change, reason, main limit and safe action in 60 seconds and proof in 120 seconds.

**Only count savings on equivalent successes.** Require the same contract revision, work, preservation, depth of checks, delivery and accessible evidence. Require comparable complete meters on at least 80% of jointly delivered pairs with every family represented. Count fresh input, cache reads, cache writes and output once by provider convention. Require a geometric mean candidate-to-dev token ratio at most 0.90 with upper bound below 1. Total cost per success including all failed, interrupted and repeated work must not rise. If missing data could reverse the decision, report unknown savings. The overnight byte counts cannot establish token or price savings.

**Source material** · [Candidate design](../../../docs/harness-investigation/new-candidate.md) · [Release plan](../../../docs/harness-investigation/release-120.md) · [Morning evidence](../../overnight-119/Reports/morning.md) · [Comparison criteria](../../../docs/harness-investigation/next-stage.md#what-would-justify-a-change)

<!-- task.js plan: end -->

## Queue status

Queue: 0 ready, 0 taken, 25 waiting, 0 done.

## Now

- nothing running

## Done, newest first

- nothing yet

## Next

- nothing ready

## Waiting on you

- Queue paused: Create the queue, save the plan, show me the proposed order, estimated costs, dependencies and success criteria, then pause and wait for my approval..
- p01-base Verify the deployed base and swap two identical copies: approve offline work on verified deployed dev after r09 and r10
- p24-screen Screen one frozen version against fixed dev: separately authorize the live screen with models and a hard spend cap
- p25-confirm Confirm quality and token costs on unseen work: separately approve a powered confirmation design and hard spend cap

## Waiting on other items

- nothing

## Standing rules

- Only plan here. Leave this board paused. After approval and verified Release 120, prepare the working queue in the fresh clone and recheck all holds.
- Work locally, in order, one item at a time. Keep the installed harness, old candidate, release, earlier boards, evidence and grades untouched.
- No deployment, push, live campaign, billable call, real model launch or automatic selection without separate permission. Use invented data and simulated workers offline.
- Keep one useful In plain English section under each title. State the problem, change and check. At closure include failures, limits, proof and the safe next step.
- Start each change from fixed dev or its smallest proved prerequisite. Measure the original, one change and its regressions. Keep simple complete code and a separately removable commit.
- Count only equivalent work. Hold the contract, effort, tools, inputs, tests, delivery, review depth and accessible proof fixed. Include all attempts and roles in cost.
- Keep the controller and answer key outside the product. Use independent checks. Preserve raw outcomes, hashes, failed attempts, missing data and disagreement.
- Stop for missed holds, unauthorized action, lost work, privacy leaks, false success, hidden failures or stale evidence. Never waive a check to save tokens.
