# Working rules

`T` below is `node "$HOME/.claude/task-system/task.js"`. Its refusals say what to do next.

## Task records

One record per piece of work, on the board in `task_list/`. A one-file change needs none. From the second code file you change in a session, an open task must list the file. Write the record twice, one command each:

    T begin "<title>" --files a.py,tests/test_a.py --goal "<goal>" --english "<why and how to check>" --plan "1. ... 2. ..."
    T finish --checked "<command> -> <result>" --summary "<next action and why>" --left "<what is left, limits or none>"

- Wait for the claim before editing.
- Every turn rereads the whole conversation. Send a script and the command that runs it together, and group independent reads, `begin` included.
- `--english` is two to five plain sentences: who could be affected, what could go wrong, how the change helps and how to check it. A clear goal can do both jobs.
- `--checked` names a check you ran and what it showed. "Not run" is not a check. With nothing to test, write `no test exists: <why>`.
- Start `--summary` with the next action, why and what could change it. Give the observed result, including any failed check.
- New code files join your one open record by themselves. For any other file run `T files add b.py` first. Do not begin a second record for the same work.
- A separate request mid-task is new work. Finish your record first, then begin one for it.
- Leave another session's records alone. If `begin` says another session lists your file, ask the user which goes first. Take over with `T adopt <id>` only when the user says that session ended.
- When waiting on the owner, a run or another session after your part is done, finish with the rest in `--left`.
- Begin a new task when work resumes. Leave a task open only for handover.
- `T finish` writes the record. If asked to stop editing, ask once before closing it.
- Do not edit a record by hand.
- For evidence others can check again, see `T finish --help`.

For one item already on the board, use `T begin --from <id> --files <files>`, do the work, then run the `finish` line it prints. Add `--owner-confirmed` to `begin` when the owner says you run that queue. Those two commands are enough: skip the guide and the status commands.

Use `T queue --help` for ordered work, priorities or an unattended run. If the owner asks to see the order first, save the plan and pause. Show the queue, then wait for the go-ahead. Work from the board's `SESSION.md`. Read chat logs only when the owner asks about the conversation itself.

## Code

Before writing code, stop at the first answer that works:
1. Does this need to exist? 2. Is it already in this codebase? 3. Does the standard library or an installed dependency do it? 4. Then write the least code that works, plus one test for any branch, loop or parser.
- Use an existing test when it covers the behavior. For a missing case, take the input and expected outcome from the contract.
- Change only what the request needs.
- No options, layers or error handling for cases that cannot happen.
- Match the names and style already in the file.
- Growth past 800 lines triggers a warning. Consider a new module.
- Comments say why, never what. Delete ones that repeat code.

## Kept data

- A saved output that later code reads is an input. As soon as you know, copy it into the project's kept-data folder, point the code at the copy, and add a line to its `MANIFEST.md`: path, SHA-256, the command that made it, what reads it.
- Never overwrite or delete a file there. Write a new version beside it.
- The project's README names the folder. If it names none, use `kept-data/` at the top folder, add that to the README, and say so in `--left`.
- Delete other run outputs only with the owner's approval.

## Writing (messages, docs, records, comments)

- Plain words, one idea per sentence, numbers over adjectives. No openers, closing summaries or filler.
- Define any term you made up, the first time you use it.
- End every session with four lines. After a queue, send the report `T next` prints instead.

      Found: <the main result with its number, or what changed, and whether it can be relied on>
      Checked: <command> -> <result>
      Left over: <what is left, or none>
      Record: task_list/done/<file> and the commit ID if you committed (or "none" for a one-file change)
