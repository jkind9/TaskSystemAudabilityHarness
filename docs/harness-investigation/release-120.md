# Release 120 · Repair dev, check the installation, then review main

**Steps 1 to 8 passed · the build to deploy is `167ecf8` · deployment on hold · 14 December 2026.** Steps 9 and 10 have not started. The owner's hold reads "Hold deployment while they work." The first qualified build `88db08d` stalled when it ran a check inside the isolated Windows benchmark worker. Build `167ecf8` adds that fix and a refusal of a summary placed after `--run`, and passed every release check again. See [the requalification](../../private/release-120/Reports/r08b.md) and [what the review found](new-candidate.md#what-the-end-of-day-review-found-and-what-was-done). Wherever this page says to deploy the qualified product, use `167ecf8` on branch `product/120b`. [Session page](../../private/release-120/docs/tasks/SESSION.md) · [Overnight evidence](../../private/overnight-119/Reports/morning.md) · [Plan for the new candidate](new-candidate.md)

## In plain English

A second instruction can erase an earlier one. A worker can also miss an important rule after a restart. Fix these problems and put a short explanation at the top of each task and queue item. Check what the next person actually receives before changing the shared installation.

## Start prompt

Send this from the current `candidate-review` workspace when ready. Reading this document grants no permission.

```text
Start Release 120. Read docs/harness-investigation/release-120.md in candidate-review and use the experiment-queue skill. Verify private/release-120 on release/120, release only the setup pause and work serially. I authorize local repairs, tests, commits and deployment of the qualified fixes to this PC's dev harness under that plan. Restore In plain English on ordinary tasks and queue items. Preserve existing work and later holds. Stop for my review of the full dev-to-main change before merging. No pushes, live campaigns or new candidate work.
```

## Order and decisions

The local [queue](../../private/release-120/docs/tasks/queue/) holds the commands and acceptance tests. The installed writer can put an explanation inside the supplied goal text. I used that for these ten cards. Step 3 makes the heading a normal part of both templates.

| Order | Work | What another person should be able to verify |
|---|---|---|
| 1 | [Check the starting point and protect current work](../../private/release-120/docs/tasks/queue/r01-baseline.md) | Both boards are distinct, the start is pinned and the old failures have witnesses. No live file changed. |
| 2 | [Keep every check and prerequisite](../../private/release-120/docs/tasks/queue/r02-arguments.md) | Neither order releases early. No partial change. The existing owner example survives. |
| 3 | [Restore In plain English on tasks and queue items](../../private/release-120/docs/tasks/queue/r03-english.md) | Exactly one populated In plain English heading follows the title on both kinds of record. A reader can find the purpose, plan, evidence and caveat without chat. |
| 4 | [Restore standing rules and respect who may act](../../private/release-120/docs/tasks/queue/r04-recovery.md) | No lost hold, duplicate unchanged notice or unauthorized claim. Long rules remain reachable. Recovery preserves the explanation. |
| 5 | [Start only when ready and bound slow checks](../../private/release-120/docs/tasks/queue/r05-closure.md) | No premature start, orphan or false success. A retry preserves work and can recover a genuinely published receipt. |
| 6 | [Tie ordinary checks to the files people receive](../../private/release-120/docs/tasks/queue/r06-proof.md) | A meaningful passing check runs once. Wrong, missing and stale evidence cannot count as current. Simple tasks keep their existing path. |
| 7 | [Check what the next worker can actually use](../../private/release-120/docs/tasks/queue/r07-handoff.md) | A fresh reader can reconstruct delivery. No private file, overwritten peer edit, early release or duplicate result. No automatic publisher. |
| 8 | [Test the complete release and prepare rollback](../../private/release-120/docs/tasks/queue/r08-qualify.md) | Full results and limitations recorded. No unresolved release blocker or unrelated file. The exact proposed change and rollback are reproducible. |
| 9 | [Deploy verified dev and check the installed harness](../../private/release-120/docs/tasks/queue/r09-deploy.md) | Installed files match the tested dev tree, both examples retain In plain English and the evidence names the exact deployed dev commit. Stop for owner review before main. |
| 10 | [Merge the reviewed dev release into main](../../private/release-120/docs/tasks/queue/r10-main.md) | The verified main and deployed dev harness trees match. The installed checkout still uses dev. No push, candidate creation or live campaign. |

Use the smallest tested changes. Read the [morning report](../../private/overnight-119/Reports/morning.md) and inspect the lab through `git -C ../overnight-119 show 59f7f31:harness/task-system/lean.js` from the release root. Preserve the lab at `c216572`. The first parser repair had an input digest mismatch and lost the empty-wait example. The corrected lab tree passed 236 checks. The separate outside-repository case needs a real folder outside Git. The lab grant file assumed a trusted writer. The publication example covered one dedicated branch. Treat those examples as tests to improve. Keep study code, temporary permissions, history and automatic publishing out of the product.

## What “In plain English” must do

The [legacy template](../../harness/task-system/template.md#in-plain-english) asks for two to five sentences. Dev's [current task template](../../private/release-120/harness/core/task-template.md) and [queue writer](../../private/release-120/harness/task-system/queue.js) go straight to the goal and plan. Fix both creation paths, guidance and examples. Keep one explanation immediately under the title, before technical detail. Use the same heading on a queued item and the task created from it.

> **In plain English**
>
> The review can start before the second test finishes. We will make the review wait for both results. We will finish the tests in each order and check when the review becomes available.

- Say who is affected, what could go wrong, how the change helps and how to check it. Keep file names, commands and specialist terms in the technical sections. At closure give the observed result, remaining limit and safe next step in everyday words. A failed check must remain visible even if others passed.
- Let the author supply the explanation once. Reuse a suitable existing goal for older commands and prefer the card's own explanation when claiming it. Handle a changed goal explicitly. Preserve quoted text, dollar signs, Unicode and line breaks. Do not add a second form, a model call, a new ceremony for one-file work or a bulk rewrite of old records.
- Check ordinary and queued creation, brief, claim, resumption, changed instructions, failed and successful finish, archive and reading old cards. Show only a short result and link on the session page. Verify the heading appears once, has useful content and survives the handoff. A heading or readability score alone cannot establish comprehension. Include a fluent but false example and an accurate example that admits a failure.

## First start and recovery

Run inside `private/release-120`. This is an independent local clone with no remote. Its active board is `docs/tasks`. Leave the inherited `task_list` and the other projects' queues alone. The prepared board is local to this PC.

```powershell
Set-Location -LiteralPath private/release-120
$T = "$HOME/.claude/task-system/task.js"
git rev-parse --show-toplevel
git branch --show-current
git rev-parse HEAD HEAD:harness
git remote
git status --short -uall
node -p "require('./harness/task-system/locate.js').locate().taskRoot"
Get-Content docs/tasks/queue/STATE
node $T queue status --full
```

At first start expect branch `release/120`, commit `c423e6bfdc340fa17f584050b0f4f4b2425f33fe`, harness tree `b274ab2d6148f3c4a2dc8ddd69624e7bd5b544b8`, only the prepared board, 10 waiting, no claims or lanes. Verify real paths and isolation. Stop on a mismatch. Only after the owner sends the start prompt, join with `node $T queue lane --mode interactive`. Read STATE again. Only if the entire line still equals `paused: Prepared only. Wait for the owner to start Release 120.` may you run `node $T queue release` once. Leave the separate owner wait on r10 in place.

1. Check `node $T queue status` and `node $T next` before each item. Read the named card. Use `node $T begin --from <id> --files <paths>` before editing. Include tests and inputs. Run a failing example on the original behavior and a passing alternative. Use disposable homes and fixture repositories. Run render from the relevant harness folder after changing it.
2. For code use `node $T finish --item <id> --verdict adopted --summary "<finding>" --left "<limits>" --run node --test <test paths>`. For an accepted inspection or release step use the same verdict with `--checked "<command> -> <observed result>" --result Reports/<id>.md` in place of `--run`. Save the evidence first. Each successor needs the preceding adopted result committed locally. Never mark a missing check as passed. Keep a failed attempt, correct a known cause and retry. Stop the release if a required result remains unproved.
3. Inspect and commit only named work and safe evidence in the release clone. Include the prepared session page, standing rules, stage note and all cards with the first checkpoint. Keep runtime state, local IDs, journal, private inputs and credentials out. Verify the recorded file hashes and committed input identities, including line endings. Follow the kept-data rule for outputs later used as inputs.
4. After interruption check status with `--full`, branch, latest result, changed files, current hold and ownership. Never release a later hold or assume a session has ended. Check for new instructions before any consequential action. Record blockers once on the board. Leave the lane when its claims are settled.

## Deployment and main

The maintained checkout is `C:/Users/james/Documents/TaskSystemAudabilityHarness`. Follow its [maintenance guide](../../private/release-120/docs/maintenance.md#branches). The queue controls preparation. Actual live harness changes belong under the maintained repository's own task record. No test should install into a real profile.

- **Before deployment.** On inspection, the live checkout was detached at `19a7656` with local changes including the kept-data rule. Its harness files matched local dev at `c423e6b`. Its older board contained outstanding claims. Verify again. Account for edits and running sessions explicitly. Do not reset, stash, adopt or terminate someone else's work. Use a clean comparison with dev. Stop before live changes if ownership, branch reconciliation or rollback is uncertain.
- **Qualify a product-only change.** Prepare a clean release diff against the named dev base. List every file and the expected harness tree. Exclude this clone's control board and experiments. With `ECC_TASK_FLOW` unset, run the [full maintenance checks](../../private/release-120/docs/maintenance.md#change-the-harness), including hook tests, rendering and validation. Use clean temporary projects outside Git for the plain-folder test. Report unavailable history tests separately. Save the exact old files, settings and recovery procedure securely. Rehearse rollback away from the live checkout.
- **Deploy at a quiet boundary.** Before r09, finish and commit r08. No worker may be mid-item on the installation being changed. Use the separate release board to record the operation, with a stable copy of its administrative tools if needed. Apply only the tested change on dev in the maintained checkout. This PC links both assistants to that folder. Run `node tools/render.cjs` and `node tools/validate.cjs` there from `harness/`. The separate-copy deploy tool is inappropriate here. Profile changes are outside this repair. If they turn out to be necessary, identify the change and get approval before reinstalling. Verify the installed command and actual generated instructions, compare the harness tree, run fresh local smoke checks and save the dev commit. On failure stop and restore only the release's changes using the rehearsed procedure.
- **Review before main.** The [maintenance guide](../../private/release-120/docs/maintenance.md#branches) reserves a weekend review for the owner. At preparation, local main `0c3e9d1` was 45 commits behind dev across 295 paths. Show the complete proposed difference, including pre-existing commits, privacy risks and test evidence. If coverage or scope is unclear, stop. Record the approved pair of commits. A changed pair needs fresh review.
- **After that approval only**, recheck the deployed tree and every hold. From a registered release lane, remove just the r10 wait with `node $T queue rank r10-main 10 --remove-wait "owner: review the full deployed dev to main change and approve the named commits"`. Merge the approved dev commit locally in a clean main worktree, keeping the live checkout on dev. Prefer a fast-forward when possible. Stop on unexpected divergence. Verify the resulting main tree against deployed dev and repeat qualification. Do not push. Save the exact starting revision for the [new candidate](new-candidate.md), verify `node $T next` and leave the lane.
