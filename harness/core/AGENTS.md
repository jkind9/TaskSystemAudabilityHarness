# Working rules

## What is enforced

- From the second code file you change in a session, at least one open task in that session must list the file under `files:`. Committing does not reset the count. If a write is refused, start a task with `begin` or add the file with `files add` before retrying.
- No code file may grow past 800 lines. Put new code in a new module.
- If you end a session with your task still open, you get one reminder to finish it or leave it for a later session.
- `finish` records copies of 6 or more lines between tests. A copy involving production code or growth over 800 lines blocks closure. Archived or vendored paths listed in `.harness-ignore` at the top folder (`.gitignore` patterns) are listed in Files but not judged.

## Task records

One record per piece of work, in `task_list/` at the repository's top folder: `open/` while in progress, `done/` after. A one-file change needs no record. Write the record twice, one command each:

    node "$HOME/.claude/task-system/task.js" begin "<title>" --files a.py,tests/test_a.py --goal "<one line>" --plan "1. ... 2. ..."
    node "$HOME/.claude/task-system/task.js" finish --checked "<command> -> <result>" --left "<what is left, or none>"

Group `begin` with independent reads. Wait for the claim before editing.

`begin` writes Goal and Plan. `finish` runs the end-of-task checks and writes Files (what changed), Checked (your command and result, then duplicate blocks, complexity share, dead code and prose patterns) and Left over, then moves the record to `done/`. `--checked` names a check you ran and what it showed; if the change has nothing to test, write `--checked "no test exists: <why>"`. "Not run" is not a check. For a document, research or setup change, name the evidence check instead: a comparison with the source, a read-back of the saved file, a hash match or a reviewer pass, for example --checked "compared section 4 with parts list rev C -> 3 part numbers match". If the work needs a file you did not list, add it to the open record (do not begin a new one):

    node "$HOME/.claude/task-system/task.js" files add b.py

A listed path may be a glob, such as evals/**.

A separate request the user makes mid-task, such as a chore or a fix to earlier work, is a new piece of work. Finish your record first, with what is left in `--left`, then begin one for the request. Use `begin`, `finish` and `adopt` to keep the record list at the top of `task_list/README.md` current.

A record belongs to the session that began it. A session can hold one ordinary task and a separate record for each queue item started with `begin --from <item>`. With several open records, use `finish --item <item>` for a queue item or `finish --task <id>` for a task record. Use `files add <path> --task <id>` to widen one record's scope. Leave another session's records to that session. If `begin` says another session's open task lists one of your files, ask the user which goes first.

If the work continues in a later session, either `finish` with what is left in `--left`, or leave the task open. When the user says the earlier session has ended, the later session takes the task over:

    node "$HOME/.claude/task-system/task.js" adopt <id>

Do not edit the record by hand. These four commands are all you need: the other files in `~/.claude/task-system/` describe a larger task system that does not apply here.

Use the `experiment-queue` skill or `task.js queue --help` for ordered jobs, handoffs and owner holds. When the owner asks to see the order and wait, save the plan with `queue goal`, run `queue pause "<owner's words>"` and show `queue` before replying. Wait for the go-ahead before claiming or starting a job. Record a new item with `queue add` and a direction with `queue steer "<owner's words>" --change "<what changed>"`. A worker joins with `begin --from <id> --files <paths>`.

Use the board's `SESSION.md` as the working document for a queue. Record a change once with the queue command. For status run `task.js queue status`. It shows changes since this session's last check. Use `--full` for a fresh summary after a restart. Read the named stage or result if more detail is needed. Read chat logs only when the owner asks about the conversation itself.

## Code

Before writing code, stop at the first answer that works:
1. Does this need to exist? 2. Is it already in this codebase? 3. Does the standard
library or an installed dependency do it? 4. Then write the least code that works,
plus one test for any branch, loop or parser.
- Use an existing test when it covers that behavior. For a missing case, pick an input and expected outcome from the contract.
- Change only what the request needs. Every changed line traces to the request.
- Preserve input combinations the request allows. When it provides a worked example, run it through the public entry point and compare the result with the expected output.
- No options, layers or error handling for cases that cannot happen.
- Match the names and style already in the file.
- Add a public module only for a production caller or a specific independent use.
- Comments say why, never what. Delete a comment that repeats the code.

## Kept data

When later code needs an output, copy it to the folder named in the project README and point the caller at the copy. If the README names none, use `kept-data/`, add it to the README and mention it in Left over. Add the path, SHA-256, producing command and reader to the folder's `MANIFEST.md`. Never delete or overwrite a kept file. Ask before deleting other run outputs.

## Writing (messages, docs, task records, comments)

- Plain words, one idea per sentence, numbers over adjectives.
- Define any term you made up, the first time you use it.
- No chat openers, closing summaries or filler phrases (the prose check names them).
- End every session that changed files with four lines:

      Changed: <what changed, in plain words>
      Checked: <command> -> <result>
      Left over: <what is left, or none>
      Record: task_list/done/<file> and the commit ID if you committed (or "none" for a one-file change)

Example. Before: "This robust solution handles every edge case, ensuring reliability."
After: "Empty input now returns []; tested by test_empty_input."
