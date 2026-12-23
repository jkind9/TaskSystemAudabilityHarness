---
name: experiment-queue
description: "Run a list of experiments or tasks in order on the board: decide whether the work needs a queue, build it from the owner's priorities, work it one item at a time with measured results, and take the owner's changes as it runs. Also how a research session proposes items to another session's queue."
when_to_use: "The owner gives several experiments or tasks to run in order, names priorities, says 'create the queue', 'run through the queue', 'work through these while I'm away', 'use the harness for session management', or asks a research session to propose experiments to the queue."
hooks:
  Stop:
    - hooks:
        - type: prompt
          prompt: "You check whether a Claude session may stop. Respond {\"ok\": false, \"reason\": \"Carry on with the queue: run task.js next.\"} only if the last assistant message shows the session is working through a task.js queue with items or proposals still left, and it has no stop instruction. Stop when the owner said to wait, or when task.js next printed 'Queue paused' or 'No item is ready' with no proposal waiting. In every other case respond {\"ok\": true}: a session doing an ordinary task, a session that only proposes items, a finished queue, or a stop the owner asked for. Hook input: $ARGUMENTS"
---

# Experiment queue

`T` is `node "$HOME/.claude/task-system/task.js"`. Its refusals say what to do next.

## 1. Queue or one task

- **Queue:** three or more separate pieces of work, each with its own result; or the owner gives priorities or dependencies; or the work runs while the owner is away.
- **One task:** one change or one experiment. Use `T begin` and `T finish`, and nothing else from this skill.

Say which you chose in one line.

## 2. Build it from the owner's words

- `T queue goal --goal "<objective and date>" --target "<this run>" --done "<success test>"`. All three are needed before an item starts. Setting all three again starts a new plan and archives the finished one.
- If the owner wants to see the order first, run `T queue pause "<owner's words>"` before adding items.
- One item per stage that has its own result:

      T queue add "<title>" --id <id> --rank <n> --goal "<goal>" --english "<problem, change and check, in two to five sentences>" --plan "<numbered steps with exact commands>" --adopt-if "<rule>"

  Leave out `--adopt-if` for a measurement. Use the owner's ids and order.
- `--waits-on <id>` waits for an item to finish, even as failed. `<id>:result` needs a results file and a verdict other than failed. `<id>:adopted` needs it adopted. `--waits-on "owner: <what>"` waits for the owner.
- Standing rules from the owner go in `task_list/queue/RULES.md`, one line each.
- Show the saved order in one short list (`T queue`). Start when the owner has authorized the run.

## 3. Run it

1. `T begin --from <id> --files <files you will change> --owner-confirmed` joins you as the runner, when the owner says you run the queue. It claims the item and shows it. If you built the queue you are its runner already: leave out `--owner-confirmed`. `T next` shows what is ready.
2. Wait for the claim.
3. Do the work. Never write numbers you did not measure.
4. Close it, save it and take the next one in one command:

       T finish --item <id> --checked "<command> -> <result>" --rely "<yes|no|unsure>: <reason>" --result <file> --summary "<the main result with its number>" --left "<the main limit, or none>" --commit "<message>" --next --files <the next item's files>

   `--rely` says whether the owner can act on the main result as it stands. If two ways of getting the main number disagree and you cannot show which is right, it is not yes. A known limit that does not change the main result is still yes. Add `--verdict <adopted|not-adopted>` when the item has an adoption rule.

   Leave out `--files` if you do not know them yet. An item that needs this result starts only once the file is committed, which `--commit` does. A run that gave no result closes with `--verdict failed` or `inconclusive` and the cause in `--summary`.
5. For a coding fix, claim its source, test and other check inputs. Let the first full check close it: `T finish --item <id> --verdict adopted --summary "<outcome>" --left "<limits>" --commit "<message>" --next --run <program> [args]`. Everything after `--run` goes to the program. `--run` replaces `--checked` and `--result`. A failure keeps the item open.

Proposals from other sessions come first: accept with `T queue rank <id> <n>` or reject with `T queue skip <id> "<why>"`. When it says "No item is ready" and no proposal waits, send the report it prints, or quote that line if it prints none, and stop. When it says "The queue is stuck", skip or correct each item it names, then run `T next`.

## 4. While it runs

- **The owner pauses:** `T queue pause "<words>"`. A running item may finish. On the go-ahead, `T queue release`.
- **The owner changes the order or adds or drops an item:** add `--steer "<owner's words>"` to `T queue add`, `rank` or `skip`. With no item to change, use `T queue steer`.
- **The owner asks something:** answer in a few lines, then carry on in the same turn. For status use `T queue status`.
- **Alone:** decide open questions yourself, choose the safer option and write the question in `--left`.
- **A refused command:** correct it and retry once. If an item still cannot start, say which and why, and stop work on that item.
- **You cannot do a claimed item now:** `T queue return <id> "<why>"`.

Read [more.md](more.md) when you hand items to helpers, take over from an ended session, cancel a running item, assign a model or lane, keep stage notes, or propose items to a queue another session runs.
