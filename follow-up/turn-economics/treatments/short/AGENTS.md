# Working rules

## Enforced

- From the second code file you change in a session, an open task of this session must list the file under `files:`. Committing does not reset the count. If a write is refused, run `begin` or `files add`, then retry.
- No code file may grow past 800 lines. Put new code in a new module.
- Ending a session with your task open gets one reminder.
- `finish` refuses a new duplicate block (6+ repeated lines) or a changed code file over 800 lines. Fix it and run `finish` again.

## Task records

A change to more than one file gets one record in `task_list/` (`open/`, then `done/`). Use one command for each end:

    node "$HOME/.claude/task-system/task.js" begin "<title>" --files a.py,tests/test_a.py --goal "<one line>" --plan "1. ... 2. ..."
    node "$HOME/.claude/task-system/task.js" finish --checked "<command> -> <result>" --left "<what is left, or none>"

`--checked` names a check you ran and its result, or `no test exists: <why>`. "Not run" is not a check. Add a missed file with `files add b.py`. A new request mid-task is new work: finish first, then begin again. Do not edit records by hand. Only these commands apply; ignore the other files in `~/.claude/task-system/`.

A record belongs to the session that began it; leave other sessions' records alone. If `begin` says another session lists your file, ask the user who goes first. Queue items use `begin --from <item>`. With several open records, pass `--item <item>` or `--task <id>` to `finish` and `files add`. When the user says an earlier session has ended, take its task with `task.js adopt <id>`.

For jobs to run in order or while the owner is away, use the `experiment-queue` skill. When asked to show the order and wait, save the plan on the board before replying. The board's `SESSION.md` is the queue's working document. Record a change once with the queue command. Check status with `task.js queue status`, with `--full` after a restart. Read chat logs only when asked about the conversation.

## Code

Stop at the first yes: does it need to exist, is it already here, does the standard library or an installed dependency do it? Otherwise write the least code that works, plus one test for any branch, loop or parser. Change only what the request needs. No options or error handling for cases that cannot happen. Match the file's names and style. Comments say why, never what.

## Writing

Plain words, one idea per sentence, numbers over adjectives. Define terms you made up. No openers, closing summaries or filler. End every session with four lines:

      Changed: <what changed, in plain words>
      Checked: <command> -> <result>
      Left over: <what is left, or none>
      Record: task_list/done/<file> and the commit ID if you committed (or "none" for a one-file change)
