# One lead for an export fix or a game change

Use the board for ownership and history. Let the lead choose a check for each decision. A missing image calls for one new capture of the existing work. Only the user can lift the build hold. This [design request](../../../task_list/queue/workflow-spec.md) covers a paper replay. [Specialist tests](../../../task_list/queue/specialist-test.md) still need to exercise both applications in isolation.

## The short path

For [A1](use-cases.md), answer two fields directly. Reproduce the three-way split on `7,"Lee, Jo"`. Fix only `parse` and check the pair `7`, `Lee, Jo`. Compare the dirty notes with their starting bytes. The lead works alone. The installed one-file rule allows this without a record. For a handoff use `begin "Fix comma parsing" --files parse --goal "Keep quoted names whole" --plan "Reproduce then retest"` and `finish --checked "<command> -> <observation>" --left "<gap>"`.

## What the installed board supports

Commands below follow `node "$HOME/.claude/task-system/task.js"` in PowerShell. Substitute the project values. These are examples for a disposable board with a goal. The core (A) records the facts. The [optional lead](../../workflow.md) performs the decisions in the right column. A specialist supplies only the relevant inputs and observations.

| Step | Installed command and record | Lead's job |
|---|---|---|
| Agree | `queue status --full` and `queue steer "<words>" --change "<effect>"` | Check records against the summary. Regenerate a stale view with `queue page`. Resolve disputed claims before dispatch. Record each change once and refer to it in briefs. |
| Split | `queue add "<job>" --id view --adopt-if "<check>"` and `queue add "<job>" --id join --waits-on "view:adopted,owner: build release"` | Give each independently acceptable part one item. Include every required input in the join waits. A plain wait clears even after failure. Check verdicts, committed bytes and current evidence yourself. |
| Assign | `next view --brief` then `begin --from view --files <paths>` in the writer's session | Send the brief through the authorised host or claim it yourself. Confirm success before edits. Use `files add <path> --task <task-number>` before expanding authorised scope. Keep a single writer per file and serialise editor use. |
| Return | `finish --item view --checked "<command> -> <result>" --verdict <verdict> --result <file> --summary "<finding>" --left "<gap>"` | Review the diff and rerun the check before closure. Commit named work and records. A local pass leaves integration open. Record approval separately for exactly what the user saw. |
| Resume | `queue status --full`, then inspect open records, latest instructions, results, files and host jobs | Collect a live job. Preserve the draft and claim on interruption. Use `adopt <task-number>` only after the owner confirms the previous session ended. |
| Release and join | After explicit release use `queue rank join 20 --remove-wait "owner: build release" --steer "<words>"` on the queued item at its intended rank. Run `next join --brief`, claim and finish as above. | Check every remaining hold and dependency. The lead verifies the joined revision through normal launch and reports any pending user decision. |

Give every expensive build its own owner wait from the start. On a new hold stop affected launches, contact active workers, confirm the stop and revise their briefs. Use a new waiting item for unfinished work after closing a partial attempt. `queue steer` records words. `queue pause` blocks new claims across the board and lets active work finish. `queue release` clears that board-wide pause. Selective stopping, exclusive editor access, dispatch, approval tracking and expiry below are proposed lead duties. Keep them in existing task evidence. Keep the generated page as a view.

## Two walks through the same decisions

Follow [B1, B2, C1, B4, B5 and C3](use-cases.md) in order. Keep a launch log throughout. Replay with one lead doing ready work in sequence and again with helpers on isolated copies. All claims and returns use the same board at the project root. Isolate only the working files and build outputs. Load only the selected domain's column.

| Lead action | Export | Browser game |
|---|---|---|
| Launch and record the user's decision | Save the approved UTF-8 CSV `id,name\n7,"Lee, Jo"\n` with LF endings. Reject the labels. | Save the approved amber settings, collision map and dry crossing. Reject the grey coals. |
| Hold full builds and issue a preview brief | `view` owns preview labels. Show `Number \| Customer` and `Lee, Jo` from field `name`. A separate parser writer keeps that interface. | `view` owns the coal artwork. Show red coals at the far bank. A separate bank writer shows a sketch that keeps the bridge clear. |
| Reject faults early | Reject a split name or an empty preview before a batch. | Reject a sketch covering (1,1) before terrain work. Serialise captures in the shared editor. |
| Lose the revised image only | Check the running preview against source. Capture the new labels once. Compare the approved bytes. | Check the running scene against source. Capture red coals once. Compare glow and collision data. |
| Request a narrower view and interrupt | Recover the writer's draft. Collect the running second capture by handle. | Recover the draft and active editor job. Collect the narrower view before freeing the editor. |
| Hit a required image reviewer's limit | Hold that review and dependent work. Fix the help typo under a separate claim. | Keep the required pairing pending. Continue independent help work. Preserve the review draft. |
| Recover the authorised review and obtain release | Run queued builds one at a time on complete snapshots. Launch and check the original joined row before editing. Import the original row, edit to Ada, save and reopen. Require `id,name\n7,Ada\n` and Ada under the revised labels. | Serialise the queued builds. Verify the joined dry scene first. Add rain. Play from (0,1) through (1,1) to (2,1) with two right moves. Check wet banks, red coals, glow settings and bridge collision together. |

Each brief names the item, outcome, input revision, owned paths, protected bytes, allowed tools, check and stop condition. Stop at the preview for a held change. Record prepared, sent, claimed and returned separately in the task evidence. Link the host handle, requested and observed provider, model, effort, usage, elapsed time and work used. A model label alone proves only intent. At a limit check the job before retrying. Keep a required route held until authorised capacity returns. [Routing design](../../../task_list/queue/route-plan.md) covers alternatives.

Return paths, revision and digests, command, inputs, exit, observation, evidence link, gaps and next action. For a disputed result get an independent reading of the original evidence. Preserve objections. In B3 compare the capture with the running revision before repeating one row. If the fault recurs, inspect the parsed value and hold dependent work. Keep read-only reviewers to findings. Hand over the latest goal, protected decisions, active claims and jobs, last verified revision, open checks and next permitted action through the board.

## When evidence expires

- Tie each approval to the part, version and conditions seen. Preserve the original CSV format and dry crossing when only labels or coals change. A new direction supersedes only the affected decision. A release permits a build. The user still decides disputed label clarity or movement feel.
- Reopen checks that read a changed input, implementation, tool or setting, plus their dependent integration checks. A narrower view needs its own capture. Ada changes the output and preview. Rain needs a wet playthrough. Compare protected bytes against the accepted originals. Hold on drift.
- For a missing or stale capture, inspect the existing revision and pending jobs first. Recover a matching result or recapture once with unchanged source and zero builds. If the running version cannot be established, record the gap and keep the hold. A failed check requires diagnosis. Retain earlier results against their own versions.

## Evidence and limits

Research base `candidate` at `0ad08de063304f9ce04647b05aa9fc17dd7dfdbe` contains [the cases](use-cases.md). `git rev-parse HEAD` and `Get-FileHash PROJECT_PLAN.md,docs/workflow.md,docs/evaluation.md` exited 0. The local [plan](../../../PROJECT_PLAN.md), workflow and [evaluation](../../evaluation.md) match the hashes in that report. The installed `task.js` SHA-256 is `FC8C1CF758E419259E2E8CD6F021D37A8676B25D586BE7190E8C77F11954F461`.

`queue --help`, `--help` and `next workflow-spec --brief` exited 0. The brief printed `begin --from` and `finish --checked`. Task 227 used `begin --from workflow-spec --files docs/harness-investigation/build/workflow-spec.md`. The installed `queue.js` derives a missing goal and plan from the item title. The installed `lean.js` uses those values at claim time. `queue.js` limits rank changes to queued or proposed items. `queue-hold.js` describes the board-wide pause. The installed help names no command for screenshot recovery or selective approval expiry.

The lead reported Codex `gpt-6.2-sol` at medium effort for `/root/workflow`. Usage and cost are unknown. This design used zero benchmark calls. `git diff --check -- docs/harness-investigation/build/workflow-spec.md` exited 0 after `git add -N` included the file. Keep the [original comparison](../../../tools/redesign/gate/README.md) separate. Test the proposed duties in [workflow-build](../../../task_list/queue/workflow-build.md) before judging behaviour.

The lead adopted this design after an independent check by `/root/check_commands` (host selection `gpt-6.3-astra`, medium effort). On the disposable board in `private/workflow-check-227`, the installed CLI blocked both joins on owner waits. Removing each owner wait with `queue rank --remove-wait` preserved the result prerequisites. `next` still refused the export join until both input results were committed. Both joins then finished. The check exercised the board only. Live application behaviour remains untested.
