---
name: experiment-queue
description: "Session management for a list of experiments or tasks: decide whether the request needs a queue or one ordinary task record; build the queue from the owner's priorities in plain words; work through it one item at a time with measured results; take the owner's messages, questions and other sessions' proposals as it runs. Also how a research session proposes items to a queue running in another session."
when_to_use: "The owner gives several experiments or tasks to run in order, names priorities, says 'create the queue', 'run through the queue', 'work through these while I'm away', 'use the harness for session management', or asks a research session to propose experiments to the queue."
hooks:
  Stop:
    - hooks:
        - type: prompt
          prompt: "You check whether a Claude session may stop. Respond {\"ok\": false, \"reason\": \"Carry on with the queue: run task.js next.\"} only if the last assistant message shows the session is working through a task.js queue with items or proposals still left, and it neither quoted task.js next printing 'No item is ready' with no proposal waiting, nor says the owner told it to stop, nor shows the queue is planned and waits for the owner's go-ahead. In every other case respond {\"ok\": true}: a session doing an ordinary task, a session that only proposes items, a finished queue, or a stop the owner asked for. Hook input: $ARGUMENTS"
---

# Experiment queue

`T` below is `node "$HOME/.claude/task-system/task.js"`. `T queue --help` lists the queue commands.

## 1. Decide: queue or one task

- **Queue:** three or more separate experiments or tasks, each with its own result, to run one after another; or the owner gives priorities or dependencies; or the work runs while the owner is away.
- **One task:** one change or one experiment, or a few edits that make one piece of work. Use `T begin` / `T finish` as usual, and do nothing else from this skill.

Say which you chose in one line, then go on.

## 2. Build the queue from the owner's words

- Set the goal once with T queue goal --goal "<owner's objective and date>" --target "<this run>" --done "<success test>". Later supply just the field that changed. T next requires all three before starting an item.
- The shared working document is SESSION.md on the board. The CLI maintains the records behind it. Save the run order on the board before replying when the owner asks to see it and wait.
- One item per experiment: `T queue add "<title>" --id <id> --goal "<goal>" --plan "<numbered steps with the exact commands>" --adopt-if "<rule>"`. Leave `--adopt-if` out for a measurement.
- Use the owner's ids if they gave any. Order: `--rank 1, 2, 3 ...` by their priority.
- Dependencies: `--waits-on <id>,<id>` waits for those items to finish, even as failed. `<id>:result` needs a results file and a verdict other than failed; `<id>:adopted` needs it adopted. Something only the owner can unblock: `--waits-on "owner: <what>"`.
- Say why each item runs, in what it costs and where: `--why "<reason>"`, `--cost "<estimate>"`, `--lane "<where>"` on `T queue add`. The page shows them beside the run order.
- Standing rules the owner gave go in `task_list/queue/RULES.md`, one line each.
- The owner wants to look at the plan before anything runs: `T queue plan "<why>"`. Nothing starts, the hooks stay quiet and you may ask the owner questions. When they say go, `T queue start "<their words>"`.
- Show the order in one short list (`T queue`), then start. The owner corrects by message.

## 3. Run it

Loop until the queue is done:

1. `T next`. If it lists proposals, decide them first: accept with `T queue rank <id> <n>` (the lowest rank runs first; 0 runs it next), or reject with `T queue skip <id> "<why>"`, for example because it repeats an item already queued or done.
2. `T begin --from <id> --files <files you will change>`.
3. Do the work. Follow `RULES.md`. Never write numbers you did not measure.
4. `T finish --item <id> --checked "<command> -> <result>" --verdict <adopted|not-adopted|measured|inconclusive|failed> --result <results file> --summary "<two or three plain sentences>" --left "<short points separated by ;, or none>"`. adopted, not-adopted and measured need `--result`, and `--checked` naming the command that measured it: `finish` refuses "not run" and "no test exists" for them on every try. failed and inconclusive need `--summary` with the cause. The owner reads both on the session page, one bullet per point and per sentence: write each as one plain sentence with its number, for example `--left "Owner to choose E3's threshold; the GPU run takes 40 minutes"`. Leave out what the page already shows, such as "single run" or "checked once".
5. Commit the work, its results file and the board files `finish` names, with `git add` of named files. An item that needs this one's result or adoption starts only once the results file is committed as `finish` recorded it. Files it lists as "also changed" are not this item's: commit a rule or proposal change of yours on its own, and leave other sessions' files alone.

When `T next` prints "No item is ready" with no proposal waiting, quote that line in your last message and stop. When it says "The queue is stuck", do not stop: skip each item it names or correct its `waits_on` line, then run `T next` again.

To hand ready items to helpers in the same session, give each helper `T next <id> --brief` for a distinct item. Each helper waits for its `begin --from` to succeed before writing and uses `finish --item <id>` to close its record. If a helper needs to list another file, it uses `files add <path> --task <id>` with the task number printed by `begin`.

## 4. While it runs

- For a new item, reordering or cancellation, add --steer "<owner's words>" to T queue add, rank or skip. That one command records the instruction and changes the item. For a direction with no item change, use T queue steer. Update a changed goal with T queue goal.
- For a stage result, timing, blocker or handover that finish does not already record, use T queue note "<stage>" "<update>". To correct part of an existing stage, add --replace "<exact old text>". T queue note "<stage>" reads just that entry. Keep any dated project plans as references.
- **The owner cancels a running item:** `T queue skip <id> "<why>"` records it on the item. The task holding it is told at `T next` and when it tries to stop: stop the job, then finish it `inconclusive` with the reason, or with the verdict of what was measured.
- **Carrying on after the session running the queue ended** (the owner says so): `T adopt <id>` for its open task; with none open, `T queue lane`. Only a session running the queue accepts or rejects proposals.
- The session page is the one working document. Record the update once with the queue command. Existing handover notes remain visible.
- **The owner's questions:** answer in a few lines, then carry on in the same turn.
- **No questions back:** the owner is away. Decide, the safer way when unsure, and write the question and your choice in `finish --left`. An item that cannot go on without the owner finishes `inconclusive`.
- **A refused `begin --from`:** correct a command error before retrying. For an item that cannot start, tell the dispatcher the item ID and refusal reason and stop work on that item.
- **Other refused commands:** run the command once more on its own. If it is refused again, note it and carry on with the rest.
- For a status question use T queue status. It returns the current summary on first use and only changed fields thereafter. After compaction use T queue status --full if you need the current state again.

## 5. Proposing items to a queue another session runs

When you are a research session beside a running queue: check T queue status and the relevant result, then add each idea worth testing with `T queue add "<title>" --id <id> --proposed --goal "..." --plan "..." --adopt-if "..."`. Leave out an idea that repeats a queued or finished item, and say why. Do not run experiments, take items or commit; the queue session decides.
