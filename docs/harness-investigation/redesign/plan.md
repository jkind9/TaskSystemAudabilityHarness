# A smaller harness · 1 of 2

Fix broken evidence links first. Keep the board for work someone must check or resume. Use the queue when one result changes the next step. For a question, disposable trial or one-file fix with no handover, skip both. [With and without the harness](../next-version/r2-reader.md), readers scored 44% after allowing for guesses. Plain Luna faced only the two easier queues. Git alone leaves the next person to reconstruct why the plan changed.

| Decision | Parts and reason |
|---|---|
| Keep | Preserve claims, order, owner directions, holds, budgets, history and checks for handover. Keep hooks for file scope and size, questions, board updates, result capture and one reminder. Protect running scripts. |
| Change | Give both clients one guide and shared checks. Preserve personal settings on upgrade and removal. Warn about files past 800 lines and copied production code. Do not block either. |
| Move out | Offer diagrams, usage totals, project checks, worktree tools, dead-code and prose scans, release tools and benchmarks separately. Routine tasks need none of them. |
| Drop | Remove bundled skills, agents, commands, spare hooks, rules and styles. Fold queue guidance into help. Retire night-shift, its guides, [eight old commands](../next-version/next-retire.md) and the old review, close and cleanup paths. |

## What the next person needs

Use `begin` (or `begin --from <id>` to claim and join), `files add`, `finish` and `adopt`. Let `begin` set up the board and `queue status` replace separate lookups. Show the next action first, why, and what could change it. [Four rewrites](2-plain-language.md) moved that decision forward 20–30 words. Nobody timed readers. Let the worker edit that opening.

Link to the approved request summary, dated plan and changes in `task_list/open/` or `done/`. The worker gives the finding, comparison and limit. The tool shows the path, saved figures, content check and exact commit. Link `results.jsonl` to command, inputs, output and exit code. Distinguish tool checks, worker claims and missing proof. [Five of 85 citations](5-checkable-records.md) pointed to the wrong version. A matching file can still be wrong.

[Restart](4-long-work.md) between independent, checked tasks. Stay through unresolved decisions. After a crash keep the claim. Run `queue status --full` and read the rebuilt `SESSION.md`. Check owner, holds, item, latest direction and reason, completed files and fingerprints, draft and next unchecked step. Stop on disagreement. Once the owner confirms the previous session ended, adopt the same item, reread the page and retest affected work. The reply alone missed a colour change.

## When the plan changes

[The queue](6-changing-queue.md) must check dependencies both when offering work and when someone asks directly. Plain `A` waits for completion. `A:result` requires an intact committed result and excludes failure and uncertainty. `A:adopted` also requires acceptance. Mark known conflicts inconclusive. This held all six flagged cases but missed a hidden conflict.

Use `queue note decisions "…" --append` to record the item, choice and reason. Continue independent work. Skip obsolete work or put one affordable check first. Replace blocked work with an item waiting on the check's result. If still unclear or over budget, leave that branch for the owner.

Default to one check. On [one table](7-ready-made-flows.md), Haiku alone found all three errors every time. Voting discarded 13 of 27 correct findings across mixed panels. For a requested panel, preview a trusted JSON list of `id`, `title`, `model` and optional `after`. After `plan:result`, launch three separate reviews through the chosen clients and verify the models. Wait for all three to finish, even failures. Combine findings, flag gaps and keep dissent. After `merge:result`, add each agreed action once with its source. Hold disputes.

<div style="break-after: page"></div>

# How to change it · 2 of 2

## Where the code goes

Under `task-system/`, give each file one job. `task.js` reads commands. `board.js` saves records. `claim.js` assigns work. `queue.js` orders it. `queue-hold.js` checks permission to proceed. `add-flow.js` expands a list. `verified-check.js` runs checks. `evidence.js` locates proof. `closing-report.js` writes the finding. `session-page.js` writes the handover. Keep individual checks in `checks/` and client connections in `scripts/hooks/`. Replace the complexity percentage with a depth warning in project code. Limit every harness function to three nested decisions or loops. [A length warning](3-code-structure.md) missed 21 of 24 deep functions. Try early returns first.

## What must keep working

Choose from the 53 `task-system/tests/test_*.js` files and three in `scripts/hooks/tests/` at `1c82b25`. Keep a case only if it protects behaviour someone relies on or a fault that really happened. Drop repeats. Look first at `lean_*`, `finish_inputs`, `verified_check`, `evidence`, `closing_report`, `queue_*`, `live_queue_regressions`, `overnight_*`, session, lock and installation tests.

Retire old command and worktree cases, bundled catalogue checks in `install_profile` and the old prose gate. Move fleet, hyperparameter and diagram tests with their tools. First carry scope, staged changes, failed commits, bad flags, missing Git and owner settings from `board_scope`, `dry_run`, `close_checkpoint`, `no_git`, `transition_guards` and `review_regressions` to the surviving commands.

## Order of work

The [four patches](patches/) for the scan, citation, hold and flow loader passed `git apply --cached --check` together against a temporary index of `1c82b25`. Together they passed the full tests (448 passed, 0 failed, 2 skipped). Adapt paths after moves. The loader preserves waits. Use plain waits only where failure is safe.

Work on a copy. Commit each change separately. Revert that commit on any miss. Repeat fixed checks three times. [For comparisons](1-change-or-luck.md), set a worthwhile gain and spending limit first. Randomise order on matched tasks. Five independent pairs cannot settle a win even if unanimous. Treat cost and model scores as clues. Scripts establish what ran and which file survived. They cannot certify the answer. Faster reading, cheaper restarts and easier upkeep remain unproved.

| Step | Test and keep rule |
|---|---|
| 1. Repair citations | Replay 85 records. Require 79 exact links and six still uncited. |
| 2. Shorten reports | In a minute, readers must find the next action sooner with no lost faults or extra alarms. |
| 3. Simplify the scan | Require the same two oversized files out of eight and depth two. |
| 4. Move or drop one part per commit | Test upgrade and removal on both clients. Preserve personal settings and pass remaining tests after each cut. |
| 5. Refresh handover | Interrupt item C. Require confirmed takeover, amber at width 7 and A and B untouched. |
| 6. Hold dependent work | Replay ten queues. Block every failed or unclear result wait, allow cleanup and independent work. |
| 7. Load flows | Interrupt loading, resume by ID and fail review two. Require review three, a visible gap and each agreed action exactly once. |
| 8. Move boards last | Pause writers. Import a copy. Require identical IDs, history, claims, drafts, holds, proofs and next item. On any difference reopen the untouched original. |

## Proposed trial · 26 December 2026

Test whether one lead can finish more verified work per unattended hour by handing off selected tasks. Use [The Conductor Method v2.0 by Alaster Sagar](The-Conductor-Method-v2.0.md) as a reference. Keep the shared Claude Code and Codex guide. Leave the installation block in the reference file. Run the trial in an experiment folder after steps 5–7 and before moving boards. Keep the paused queue separate.

### How the lead works

1. Write down the outcome and the check that would disprove success. Work alone on small or tightly coupled changes. Only the lead delegates. Give each helper a distinct ready item, the files it owns, the minimum context and a check. Require a successful claim before writing. If delegation is unavailable, work alone and label any self-check.
2. When a costly decision rests on weak evidence, ask for the strongest objection and the cheapest test that could settle it. Keep dissent until the evidence settles it. In the [review trial](7-ready-made-flows.md), voting lost 13 of 27 correct findings on one table. Keep one check as the default.
3. The lead tests the combined change against the original request. Check for incompatible interfaces, duplicated work and changes outside the request. Rerun the relevant test on the combined tree. Record the command, result and remaining uncertainty once on the board.
4. On failure, retry only the affected work after identifying a cause. If the same failure returns, try a different diagnostic check or mark the result inconclusive. Hold dependants and continue unrelated work. After a restart, follow the takeover and owner rules above.

### First test without model calls

On published `main` at `0c3e9d1`, a scratch queue accepted a worker's “adopted” verdict for error 9 against a limit of 2. Committing the result released the dependent item. The file was intact, but the decision was wrong. Replay this on the redesign build before drawing conclusions about it.

Use the existing queue. Have A save the measurement, VERIFY wait on `A:result` and independently compare the saved number with the limit, and B wait on `VERIFY:adopted`. In the scratch replay, B started at 2 and stayed blocked at 9 or a missing value. Unrelated C could start in all three cases. Check both the offered item and a direct claim. Also try a stale result, a conflicting measurement and an interrupted verifier. A worker's verdict alone must never release B. Use a deterministic check wherever the rule permits one.

### Decide what earns a place

Compare the same redesign build four ways. Start with its usual workflow, then add the lead instructions alone, then selective delegation, then independent acceptance and recovery. Compare adjacent versions on matched tasks in random order, separately for each client. Include a small solo fix, independent changes that clash when combined, a misleading success report, a worker interruption and an owner pause. Keep the inputs, model, effort and external grader fixed within each comparison. Record which helpers actually ran.

Count objectives the independent grader accepts per unattended hour. Include failures, retries, waiting and all helpers. Report owner interventions, incorrect acceptances, regressions, unnecessary additions and total tokens and cost per accepted objective. Mark incomplete meters explicitly. [Set a worthwhile gain](1-change-or-luck.md) before the first run. Record why each expense was needed.

Reject any version that accepts a seeded failure, violates a hold, overwrites peer work or loses a claim. Keep a change only if it meets the agreed gain without more regressions or owner interventions. Keep the simpler workflow if the result is inconclusive. Save each decision and its evidence in the experiment folder. No installation or merge is part of this trial.

## What the owner decided

23 December 2026. Where these differ from anything above, follow these.

- **Spending.** The queue may spend what it judges essential, including on follow-up checks. There is no fixed limit per check. It records why each one was needed and what it cost.
- **Work allowed while the owner is away.** Research, tests in the experiment folders, documentation and visualisations. Anything else waits for the owner, such as installing or merging.
- **Bricks.** Build in small, self-contained pieces, like Lego. A brick does one job, takes only the inputs it needs, has its own settings, and can be swapped without changing what surrounds it. New bricks come from experiments that worked. The experiment folder keeps the record.
- **File size.** Warn at 800 lines. Do not block.
- **Code comes first.** Simple, easy to read, shallow and easy to maintain matters more than any check.
- **No unnecessary tests, assertions or checks.** Keep one only if it protects behaviour someone relies on or a fault that really happened.
- **Public records.** The owner's requests may appear in full. Passwords and sign-in tokens never do.

**How I read two points.** Copied production code should also warn instead of block, because nobody has measured a benefit from blocking. The old tests are a list to choose from, not a set to carry over whole. Change either if the owner disagrees.
