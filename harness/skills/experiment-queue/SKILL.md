---
name: experiment-queue
description: "Session management for a list of experiments or tasks: decide whether the request needs a queue or one ordinary task record; build the queue from the owner's priorities in plain words; work through it one item at a time with measured results; take the owner's messages, questions and other sessions' proposals as it runs. Also how a research session proposes items to a queue running in another session."
when_to_use: "The owner gives several experiments or tasks to run in order, names priorities, says 'create the queue', 'run through the queue', 'work through these while I'm away', 'use the harness for session management', or asks a research session to propose experiments to the queue."
hooks:
  Stop:
    - hooks:
        - type: prompt
          prompt: "You check whether a Claude session may stop. Respond {\"ok\": false, \"reason\": \"Carry on with the queue: run task.js next.\"} only if the last assistant message shows the session is working through a task.js queue with items or proposals still left, and it has no stop instruction. Stop when the owner said to wait, or when task.js next printed 'Queue paused' or 'No item is ready' with no proposal waiting. In every other case respond {\"ok\": true}: a session doing an ordinary task, a session that only proposes items, a finished queue, or a stop the owner asked for. Hook input: $ARGUMENTS"
---

# Experiment queue

`T` below is `node "$HOME/.claude/task-system/task.js"`.

## 1. Decide: queue or one task

- **Queue:** three or more separate experiments or tasks, each with its own result, to run one after another; or the owner gives priorities or dependencies; or the work runs while the owner is away.
- **One task:** one change or one experiment, or a few edits that make one piece of work. Use `T begin` / `T finish` as usual, and do nothing else from this skill.

Say which you chose in one line, then go on.

## 2. Build the queue from the owner's words

- Set the plan in `SESSION.md` with `T queue goal --goal "<owner's objective and date>" --target "<this run>" --done "<success test>"`. Later supply just the field that changed. `T next` requires all three before starting an item.
- Once the current run finishes, supply all three fields for the next plan. The harness archives the finished page, task items and stage notes. Find those receipts under History on `SESSION.md`. New items are ranked within the active queue.
- Keep shared queue updates in `SESSION.md`. Task records and measured results supply its completed stages. When the owner asks to see the order and wait, use `T queue pause "<owner's words>"` before adding items.
- Use one item per key stage with its own result. Write its steps in the item. Use `T queue add "<title>" --id <id> --goal "<goal>" --english "<problem, change and check>" --plan "<numbered steps with the exact commands>" --adopt-if "<rule>"`. Leave `--adopt-if` out for a measurement. Give the reader two to five sentences in plain English. A clear goal can supply them. A claim reuses the explanation unless the goal changes. For example, "Reviewers can start too soon. Wait for both results. Finish the checks in each order to see when review opens."
- Use the owner's ids if they gave any. Order: `--rank 1, 2, 3 ...` by their priority.
- Dependencies: `--waits-on <id>,<id>` waits for those items to finish, even as failed. `<id>:result` needs a results file and a verdict other than failed; `<id>:adopted` needs it adopted. Something only the owner can unblock: `--waits-on "owner: <what>"`.
- Standing rules the owner gave go in `task_list/queue/RULES.md`, one line each.
- Show the saved order in one short list (`T queue`). Start when the owner has authorized the run.

## 3. Run it

Loop until the queue is done:

1. `T next`. If it lists proposals, decide them first: accept with `T queue rank <id> <n>` (the lowest rank runs first; 0 runs it next), or reject with `T queue skip <id> "<why>"`, for example because it repeats an item already queued or done.
2. `T begin --from <id> --files <files you will change>`.
3. Do the work. Follow the standing rules shown on `SESSION.md`. Never write numbers you did not measure.
4. In `--summary` say what happened, including failed checks. Use `--left` for limits and the safe next step. For a coding fix, claim its source, test and other check inputs. Run the first full check with `T finish --item <id> --verdict adopted --summary "<outcome>" --left "<limits>" --run <program> [args]`. Everything after `--run` goes to the program. A passing check saves the command, output and input hashes under the board's `checks/` and closes the item. A failure or changed input keeps it open. File patterns cover Git-visible regular files. For an existing measured result use `T finish --item <id> --checked "<command> -> <result>" --verdict <verdict> --result <file> --summary "<outcome>" --left "<remaining work>"`. Failed and inconclusive items can close with the cause in `--summary`.
5. Commit the work, its results file and the board files `finish` names, with `git add` of named files. An item that needs this one's result or adoption starts only once the results file is committed as `finish` recorded it. Files it lists as "also changed" are not this item's: commit a rule or proposal change of yours on its own, and leave other sessions' files alone.

When `T next` prints "No item is ready" with no proposal waiting, quote that line in your last message and stop. When it says "The queue is stuck", do not stop: skip each item it names or correct its `waits_on` line, then run `T next` again.

An unassigned item needs a registered runner. Advice and proposals confer no right to claim. For a different worker, assign the item with --lane when adding it. To join existing runners use `T queue lane --owner-confirmed` only when the owner has authorized that worker. This records an operator decision. It cannot authenticate a local writer.

To hand ready items to helpers in the same session, give each helper `T next <id> --brief` for a distinct item. Each helper waits for its `begin --from` to succeed before writing and uses `finish --item <id>` to close its record. If a helper needs to list another file, it uses `files add <path> --task <id>` with the task number printed by `begin`.

To assign a stage, add `--model <label>` to `queue add`. Use `--lane <worker>` to restrict the session too. The approved launcher supplies `HARNESS_MODEL`. The worker can claim with `begin --from <id> --model <label>`. A conflicting label stops the claim. An adopted result needs a matching worker label at finish. Only provider receipts confirm execution.

For offline advice from an approved local snapshot, run `T next <id> --recommend <file>` or `T begin "<title>" --recommend <file>` for ordinary work. Neither command claims work, reserves capacity or calls a provider. Keep the owner's choice. Two independent items and a merge with `--waits-on a:result,b:result` form a comparison.

Use `T next <id> --brief --compact` for a short research task. It gives the worker the task CLI path, constraints and prerequisite results without loading a full worker profile. A worker using the CLI checks status for owner changes. For a read-only lookup the claiming lane can send just the question and source paths to a helper, then verify its answer and record the result itself.

## 4. While it runs

- When the owner says to pause or to finish the current run and wait, use `T queue pause "<owner's words>"`. A running item may finish. The pause holds new claims across restarts and takeovers. On the owner's go-ahead, use `T queue release` before the next claim.
- For a new item, reordering or cancellation, add --steer "<owner's words>" to T queue add, rank or skip. That one command records the instruction and changes the item. For a direction with no item change, use T queue steer. Update a changed goal with T queue goal.
- For a stage result, timing or blocker, use `T queue note "<stage>" "<update>"` when finish does not already record it. Add `--replace "<exact old text>"` to correct part of a stage. Use `T queue note "<stage>" --archive` to retire it. Keep permanent working notes between the plan markers in `SESSION.md`.
- At fresh startup, read `SESSION.md` for the current plan. The harness archives closed items, stale plan files and old stage notes. Continue or adopt earlier work when the owner asks.
- **The owner cancels a running item:** `T queue skip <id> "<why>"` records it on the item. The task holding it is told at `T next` and when it tries to stop: stop the job, then finish it `inconclusive` with the reason, or with the verdict of what was measured.
- **Carrying on after the session running the queue ended** (the owner says so): `T queue lane --replace <its lane in queue/LANE> --owner-confirmed`, then `T adopt <id> --ended <previous session> --owner-confirmed` for its open task. Only a session running the queue accepts or rejects proposals.
- **Closing an ended session's records** without running the queue: `T adopt <id> --ended <previous session> --owner-confirmed`, then `T finish --task <id>`. The lanes stay as they are.
- **The owner says this session leaves the queue:** `T queue leave`. Other lanes and their claims stay.
- **The owner's questions:** answer in a few lines, then carry on in the same turn.
- When the owner wants questions during a run, register with `T queue lane --mode interactive`. Use `--mode unattended` when the owner asks the lane to work alone. An unattended lane writes decisions in `finish --left`. An item that needs an owner's answer can finish `inconclusive`. During an owner hold, ask the question needed for release.
- **A refused `begin --from`:** correct a command error before retrying. For an item that cannot start, tell the dispatcher the item ID and refusal reason and stop work on that item.
- **Other refused commands:** run the command once more on its own. If it is refused again, note it and carry on with the rest.
- For a status question use T queue status. It returns the current summary on first use and only changed fields thereafter. After compaction use T queue status --full if you need the current state again.

## 5. Proposing items to a queue another session runs

When you are a research session beside a running queue: check T queue status and the relevant result, then add each idea worth testing with `T queue add "<title>" --id <id> --proposed --goal "..." --plan "..." --adopt-if "..."`. Leave out an idea that repeats a queued or finished item, and say why. Do not run experiments, take items or commit; the queue session decides.
