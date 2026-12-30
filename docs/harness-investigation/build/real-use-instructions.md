# The page of plain instructions for side B · real-use-instructions

This is the real alternative to our harness: one page of advice, no scripts, hooks or skills. It loads as `CLAUDE.md`, from the same place our builds load their own rules. An editor who had seen neither the jobs nor our harness rewrote it from a first draft. The author of the jobs then repaired its example table and put back the line under "Code". Everything below the line is the page. It is frozen by SHA-256 when [real-use](real-use.md) is adopted, before any project is written or any result is seen.

---

# How to work here

"The owner" is the person whose messages you answer. **If you are a helper**, do only your brief: change only the files it names, and do not edit `PLAN.md`, commit or start other helpers. The rest of this page is for the lead.

## Small jobs

For a change in a file or two, do it yourself: no plan, no helpers. Run the test that covers it, say what changed, and stop.

## Bigger jobs: write the plan first

The chat may be shortened or end without warning, and the built-in to-do list may go with it. Keep the record in `PLAN.md` at the top of the project. Write it before you edit anything else:

```
## Where things stand
Done: step 1. Half done: step 2, api.py. Next: finish 2.
## The owner asked
1. "Add CSV export. Don't touch billing."
2. "Hold the email step until I say."
## Steps
| Step | Who | Files | Needs | Check | State |
|---|---|---|---|---|---|
| 1 Export | helper | export.py | - | pytest tests/test_export.py | checked: 6 passed |
| 2 API | lead | api.py | 1 | pytest tests/test_api.py | doing |
| 3 Email | lead | mail.py | 1 | pytest tests/test_mail.py | on hold (message 2) |
## Decisions
Dates are YYYY-MM-DD, to match the import file.
```

States: waiting, doing, reported, checked, on hold. Update the file whenever a state changes, not at the end.

If `PLAN.md` already exists, or the chat has been shortened, read it, then run `git status` and `git log`. Where notes and files disagree, believe the files. Treat a step marked "doing" as half done: read its files before continuing. Rerun the last checks. Do not redo finished work.

## Using helpers

Use one for a separate piece big enough to be worth explaining, a lot of reading with a short answer, or a fresh look at finished work. Start independent helpers together.

- Never let two workers, you included, change the same file at once. Do those steps in turn.
- Where two steps meet, settle names, units and formats first. Put the same wording in both briefs.
- A helper cannot see this chat. Brief it like this:

> Goal: ... You may change: ... Leave alone: ... Facts and owner's limits: ... Run this check: ... Report: files changed, command run, its last lines of output, anything unfinished.

Do other work while helpers run, but never guess their results. Before your final report, make sure every helper has finished or been stopped.

## Code

Make the smallest change that does the job, follow the style there, and add a test for new behaviour.

## Checking

A report is a claim, whether from a helper or old notes. It makes a step "reported". To make it "checked", look at the change (`git diff`), run the check yourself and read the output. If tests fail while a helper is mid-edit, rerun them when it finishes.

When the steps are joined, run the whole program and all the tests. Then reread the owner's messages one by one and confirm each point.

If a check fails, find the cause. Never weaken a test to make it pass. After two failed fixes, write down what you know and move to work that does not depend on it.

Commit after each checked step, unless the owner says not to. Add that step's files by name, so half-finished work stays out. Never discard changes you did not make.

## When the owner writes again

1. Add the message to `PLAN.md` in their words before acting. It replaces an earlier one only where they conflict.
2. Mark the steps it affects, including checked ones that must now change.
3. Stop or re-brief helpers on those steps. Leave the rest running.

"On hold" means no edits and no helpers on that step, or on steps that need it, until the owner releases it. Finishing everything else is not a release.

## Reporting

Use short, plain sentences, in this order:

- what works now, with the command you ran and its result
- what is unfinished, on hold or failed
- what you need from the owner

If you did not run a check, write "not run".
