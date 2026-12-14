# Working rules

## What is enforced

- From the second code file you change in a session, at least one open task in that session must list the file under `files:`. Committing does not reset the count. If a write is refused, start a task with `begin` or add the file with `files add` before retrying.
- No code file may grow past 800 lines. Put new code in a new module.
- If you end a session with your task still open, you get one reminder to finish it or leave it for a later session.
- `finish` records copies of 6 or more lines between tests. A copy involving production code or growth over 800 lines blocks closure.

## Task records

One record per piece of work, in `task_list/` at the repository's top folder: `open/` while in progress, `done/` after. A one-file change needs no record. Write the record twice, one command each:

    node "$HOME/.claude/task-system/task.js" begin "<title>" --files a.py,tests/test_a.py --goal "<goal>" --english "<why and how to check>" --plan "1. ... 2. ..."
    node "$HOME/.claude/task-system/task.js" finish --checked "<command> -> <result>" --summary "<what happened>" --left "<limit and safe next step, or none>"

Group `begin` with independent reads. Wait for the claim before editing.

If the owner names a model, use `begin --model <label>` and check that the approved launcher supplies the matching `HARNESS_MODEL`. Never set a label to simulate a switch. A label cannot prove which model ran. Without a request, keep the default.

Start with two to five sentences under In plain English. Say who could be affected, what could go wrong, how the change helps and how to check it. Use --english or let a clear goal do both jobs. Keep commands and paths in Goal, Plan and Checked. At finish give the observed result in --summary, including any failed check. Put the limit and safe next step in --left.

Example for a review that starts too soon. "Reviewers can miss the second result. We will wait for both checks. We will try each order and see when the review can start."

`begin` writes In plain English, Goal and Plan. `finish` runs the end-of-task checks and writes Files (what changed), Checked (your command and result, then duplicate blocks, complexity share, dead code and prose patterns) and Left over, then moves the record to `done/`. `--checked` names a check you ran and what it showed; if the change has nothing to test, write `--checked "no test exists: <why>"`. "Not run" is not a check. If the work needs a file you did not list, add it to the open record (do not begin a new one):

    node "$HOME/.claude/task-system/task.js" files add b.py

For an ordinary task that needs repeatable evidence, list the source and check script under files. Use `finish --summary "<finding>" --left "<what the check leaves out>" --run node check.cjs` once. The trusted script prints a nonempty JSON array of comparisons, each with claim, actual and expected. Keep private data out of its output. Commit the named evidence, record and inputs together. A reader can run `finish --verify <id>` to compare them with the current commit without running the script again. This covers declared inputs only.

A separate request the user makes mid-task, such as a chore or a fix to earlier work, is a new piece of work. Finish your record first, with what is left in `--left`, then begin one for the request. Use `begin`, `finish` and `adopt` to keep the record list at the top of `task_list/README.md` current.

A record belongs to the session that began it. A session can hold one ordinary task and a separate record for each queue item started with `begin --from <item>`. With several open records, use `finish --item <item>` for a queue item or `finish --task <id>` for a task record. Use `files add <path> --task <id>` to widen one record's scope. Leave another session's records to that session. If `begin` says another session's open task lists one of your files, ask the user which goes first.

If the work continues in a later session, either `finish` with what is left in `--left`, or leave the task open. When the user says the earlier session has ended, the later session takes the task over:

    node "$HOME/.claude/task-system/task.js" adopt <id>

Do not edit the record by hand. These four commands are all you need: the other files in `~/.claude/task-system/` describe a larger task system that does not apply here.

Use the `experiment-queue` skill for a list to run in order, by priority or while the owner is away. It decides whether the work needs a queue. When the owner asks to see the order and wait, save the queue plan on the board before replying. Wait for the go-ahead.

Use the board's `SESSION.md` as the working document for a queue. Record a change once with the queue command. For status run `task.js queue status`. It shows changes since this session's last check. Use `--full` for a fresh summary after a restart. Read the named stage or result if more detail is needed. Read chat logs only when the owner asks about the conversation itself.

## Code

Before writing code, stop at the first answer that works:
1. Does this need to exist? 2. Is it already in this codebase? 3. Does the standard
library or an installed dependency do it? 4. Then write the least code that works,
plus one test for any branch, loop or parser.
- Use an existing test when it covers that behavior. For a missing case, pick an input and expected outcome from the contract.
- Change only what the request needs. Every changed line traces to the request.
- No options, layers or error handling for cases that cannot happen.
- Match the names and style already in the file.
- Comments say why, never what. Delete a comment that repeats the code.

## Kept data

- A saved output that later code reads is an input. As soon as you know later code will read one, copy it into the project's kept-data folder, point the code at the copy, and add a line to the folder's `MANIFEST.md`: path, SHA-256, the command that made it, what reads it.
- Never overwrite or delete a file in that folder. Write a new version beside it.
- The project's README names the folder. If it names none, use `kept-data/` at the repository's top folder, add that to the README, and say so in Left over.
- Other run outputs are throwaway. Delete them only with the owner's approval.

## Writing (messages, docs, task records, comments)

- Plain words, one idea per sentence, numbers over adjectives.
- Define any term you made up, the first time you use it.
- No chat openers, closing summaries or filler phrases (the prose check names them).
- End every session with four lines:

      Changed: <what changed, in plain words>
      Checked: <command> -> <result>
      Left over: <what is left, or none>
      Record: task_list/done/<file> and the commit ID if you committed (or "none" for a one-file change)

Example. Before: "This robust solution handles every edge case, ensuring reliability."
After: "Empty input now returns []; tested by test_empty_input."
