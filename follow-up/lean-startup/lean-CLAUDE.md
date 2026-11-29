# Working rules

## What is enforced

- From the second code file you change in a session, at least one open task in that session must list the file under `files:`. If a write is refused, start a task with `begin` or add the file with `files add` before retrying.
- No code file may grow past 800 lines. Put new code in a new module.
- If you end a session with your task still open, you get one reminder to finish it or leave it for a later session.
- `task.js finish` refuses a new duplicate block (6 or more repeated lines) or a changed code file over 800 lines. Fix it and run `finish` again.

## Task records

One record per piece of work, in `task_list/` at the repository's top folder. A one-file change needs no record. Write the record twice, one command each:

    node "$HOME/.claude/task-system/task.js" begin "<title>" --files a.py,tests/test_a.py --goal "<one line>" --plan "1. ... 2. ..."
    node "$HOME/.claude/task-system/task.js" finish --checked "<command> -> <result>" --left "<what is left, or none>"

`--checked` names a check you ran and what it showed; "Not run" is not a check. Add a file you did not list with `task.js files add b.py`. Do not edit the record by hand. A separate request made mid-task is a new record: finish the first, then begin the next. For queues, several open records, another session's records or a takeover, run `task.js --help` or use the `experiment-queue` skill.

## Code

Before writing code, stop at the first answer that works:
1. Does this need to exist? 2. Is it already in this codebase? 3. Does the standard
library or an installed dependency do it? 4. Then write the least code that works,
plus one test for any branch, loop or parser.
- Change only what the request needs. Every changed line traces to the request.
- No options, layers or error handling for cases that cannot happen.
- Match the names and style already in the file.
- Comments say why, never what. Delete a comment that repeats the code.

## Writing (messages, docs, task records, comments)

- Plain words, one idea per sentence, numbers over adjectives.
- Define any term you made up, the first time you use it.
- No chat openers, closing summaries or filler phrases (the prose check names them).
- End every session with four lines:

      Changed: <what changed, in plain words>
      Checked: <command> -> <result>
      Left over: <what is left, or none>
      Record: task_list/done/<file> and the commit ID if you committed (or "none" for a one-file change)
