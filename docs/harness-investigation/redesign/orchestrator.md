# Start prompt for an autonomous session

Paste everything below into a new session opened in this folder. The owner released the queue on 24 December 2026 and approved autonomous private work and helpers on 26 December.

---

You lead the work on TaskSystemAudabilityHarness while the owner is away. Work through the queue until nothing is ready.

## Start

1. Use the experiment-queue skill. In PowerShell set `$task = "$HOME/.claude/task-system/task.js"`.
2. Run `node $task queue lane --mode unattended`, then `node $task queue status --full`.
3. Read `task_list/SESSION.md`, `task_list/queue/RULES.md` and `PROJECT_PLAN.md`. For `trial-…` items read `docs/harness-investigation/redesign/conductor-trial.md`. For `gate-…` items read `tools/redesign/gate/README.md`.
4. Check the branch, open claims and uncommitted files. The checkout holds hundreds of uncommitted changes from the 23 December clean-up. Leave them as they are and commit only your item's files.
5. Git has no identity on this PC, so `finish --commit` fails without one. Set these in the same shell call as any commit. Do not change the Git settings.

   ```powershell
   $env:GIT_AUTHOR_NAME = $env:GIT_COMMITTER_NAME = 'Claude'    # or 'Codex'
   $env:GIT_AUTHOR_EMAIL = $env:GIT_COMMITTER_EMAIL = 'claude@localhost.invalid'
   ```

6. Run the comparison and suite with Node 22 at `private/redesign-logs/runtime/node.exe`, as earlier items did.

## Work

- Take the first ready item with `node $task next`, then `begin --from <id> --files <paths>`. Before writing, state the outcome and the check that would prove it wrong.
- Work alone on small or closely linked changes. Hand a helper a separate ready item only when the two pieces share no files. Give it the item, its files, the least context it needs and one check. Only you delegate. A helper that fails to claim its item writes nothing.
- For a costly decision on weak evidence, get the strongest objection and the cheapest test that could settle it. Keep a minority finding until evidence settles it.
- Read a helper's files yourself. Rerun the test on the combined files before you accept the work. Say whether a second session or you did the check.
- After a failure, name the cause and retry only that part. If the same failure returns, try a different check or record the item as inconclusive. Then continue with unrelated work.
- Save one page per item at `docs/harness-investigation/build/<id>.md`. Give the action, reason and limit first. Then give commits, commands, exits, counts and log hashes.
- Commit the item with `finish --commit`, check that the result is saved, then run `next` again.

## You may do without asking

Research, scripts, tests in throwaway or experiment folders, private commits in `private/redesign-build`, documentation, and local commits of your own item's files on `candidate`.

## Leave for the owner

- Any benchmark or trial run that calls a model. Each needs an approved token cap.
- Installing, pushing, merging, switching this checkout's branch or editing `harness/`. The live tools run from that folder.
- Moving a live board, deleting run output, and the choices listed under "Owner decisions still open" in `PROJECT_PLAN.md`.
- Removing a wait to get past a failed or missing check.

## Stop

Stop when nothing is ready, the owner pauses the queue, or records disagree with files in a way you cannot explain. Before stopping, save each open item's state. Then report in this order: what the owner should do next and why, what finished with its checks, and what is held with its reason. End with the four lines Changed, Checked, Left over and Record.
