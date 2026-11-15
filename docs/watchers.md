# Background watchers for docs and git: a scope

*Proposal, 15 November 2026. Nothing here is built. Everything it describes stays off unless the owner turns it on for a repository.*

*Known gap, found in review on 15 November: a doc job below edits the file in place, and a refused edit is reverted. If another session writes to that doc during the job, the revert can erase that write. Hash checks show the change but do not prevent it. PLAN.md defers the watchers until a job writes its edit to a separate copy, which is applied only if the doc is unchanged.*

This page scopes two optional helpers for the harness. One keeps documentation true to the code. The other keeps git history up to date. They run in the background while ordinary Claude Code sessions do the work. The page covers the reason, the design, memory and context, the off switches, risks, a trial and the build steps.

## Why

The week of 7–14 November (130 session transcripts and 18,005 hook runs, summarised in `performance_notes`) showed two jobs that no session owns.

Commits. Assistants commit only when asked, and nothing reminded the owner to ask. The longest gap between commits was 94 hours, and the final manuscript was still untracked at the end of the week.

Shared documents. The files sessions waited on were documents, not code: the BIBLE, RESULTS.md, the edit log, the .tex sources and protocol.json. Sessions parked edits in PROPOSED_SHARED_ADDITIONS.md, and one patch file turned dashes and arrows into "?".

A dirty tree also bent two harness checks. The task gate counts every uncommitted code file, so its "first file is free" rule never applied. `finish` compares the working tree with the last commit, so its Files list and its duplicate and complexity numbers cover every change since that commit, including other work. Task 209 could not close until E28 was committed.

About 12 sessions ran at once on 13 November, each busy with its own task. Tidying up after them was nobody's job.

## The design in one paragraph

A watcher is a small Node program that runs in the background for one repository. It checks git status and the task board every 30 seconds, and uses no model and no tokens while it waits. When it sees work, it does the work with a plain script where it can, such as building a commit from a finished task record. Otherwise it starts a job: one fresh, short Claude Code session (`claude -p`) with a narrow brief, which does one thing and exits. The model never runs git; the Node program does. What the watcher needs to remember goes into a ledger file, one line per job: what it saw, what it did, what it cost and what waits for the owner.

Terms used below:

- watcher: the background Node program;
- job: one short model session the watcher starts;
- ledger: the watcher's log, which is also its memory;
- proposal: a ready change waiting for the owner's yes.

### Why not a long-running Claude session

Leaving a Claude Code session open on a loop would be quicker to set up. It would cost more and get worse over time.

Every model step re-sends the whole conversation. In the Study 2 pilot, about 95% of each session's input was re-sent earlier context. A watcher session that checks every few minutes for a day pays that on every check, even when nothing changed. Last week's median main-session turn re-read 274k tokens, and a day-long watcher session would grow to that size too.

Its context would also fill, and each compaction would swap detail for a summary. The writing rules sit at the start of the conversation and fall further behind with each turn. That is how plain English drifts in long sessions.

A fresh job starts with only the rules, the last 20 ledger lines and the one change it is about. It has nothing to compact, and the writing rules are always near the top.

## The git watcher

### When it acts

- A task record arrives in `task_list/done/`.
- Uncommitted work is older than 4 hours, or more than 20 files are uncommitted (both settable). This produces a note only.

### What it commits

For a finished task, with no model:

1. Take the files the record declares (`files:`) that git shows as changed, plus the record itself.
2. Leave out any file that another session's open task lists, and any file changed after `finish` ran. This needs one small change to `finish`: record a hash of each file it listed. A file whose hash no longer matches is still being edited.
3. Build the message from the record: the title as the subject line, then Goal, the first Checked line and Left over, then `Task: <id>`. The record already holds a plain account of the work, so no model is needed.
4. Run `git commit` with those paths named one by one. It never stages everything.

Files that changed but that the task did not declare are named in the proposal as "changed, not part of task <id>, left out". They wait for the owner. This matters because `finish` lists every file changed since the last commit, so in a dirty tree its Files list includes older, unrelated work.

A one-file change has no record. For those the watcher starts a small job (Haiku) to draft a two-line message from the diff, under the same path rules.

### What it never does

It never pushes, pulls, forces, amends, rebases, resets, switches branches or deletes branches. It never commits a file that .gitignore covers, a file over 5 MB, or a file whose name looks like a secret (`.env`, `*.pem`, `id_rsa`). While `.git/index.lock` exists it waits for the next check.

### Modes

| Mode | What happens | Tokens |
|---|---|---|
| off (default) | nothing; the hooks print nothing | 0 |
| remind | session start and `finish` show "14 files uncommitted, 31 hours since the last commit" | 0 |
| propose | builds each commit and waits; the session-start note lists what waits; `watch.js approve <n>` or `watch.js approve all` commits | 0 for a task with a record |
| commit | commits after each finished task, local only | 0 for a task with a record |

Pushing stays with the owner in every mode.

The first time the watcher is turned on in a repository with a backlog, it makes one backlog proposal. Uncommitted files are grouped under the finished task that declares them, and the rest are listed as unclaimed. It never commits unclaimed files on its own.

Committing after each task also fixes the two bent checks above. With a clean tree, the task gate's first-file rule works as written, and `finish` measures only the task's own changes.

## The docs watcher

### When it acts

After the git watcher has committed a finished task, so the job reads committed code.

### Step 1: find docs that may be wrong (no model)

- Docs (`*.md`, `*.rst`, `*.txt`) that name a file, function or command the task changed, renamed or removed. Found by searching for the names in the diff.
- The README in the folder of each changed file.
- Stale references: a path or name in backticks that no longer exists anywhere in the repository. This is also counted at each commit, so the trend can be tracked.

If step 1 finds nothing, no job starts and nothing is spent.

### Step 2: the job (Sonnet)

A fresh `claude -p` session with these limits:

- Tools: Read, Grep, Glob and Edit only. With no Bash and no Write, it cannot create files or run git.
- A hook for this job only, passed with `--settings`, refuses an edit to any file outside the list from step 1.
- The brief is about 40 lines: the writing rules, the task record, the names that changed, and the doc sections that mention them. The writing rules are the harness style card's writing half with its before/after example. FINDINGS.md (suggested improvement 5) found that pairing held style best.
- The instruction: make the smallest edit that makes each doc true again. Do not restyle, reorder or extend text that is already correct.
- It stops after 10 minutes or at `--max-budget-usd` (a flag in Claude Code 2.1.289). The watcher picks its session id (`--session-id`), so the ledger line points at the transcript and the cost is counted per session.

The harness gates stay on for the job. Doc edits pass the task gate, which checks code files only. With no open task, the job gets no end-of-session reminder.

### Step 3: check the edit (no model)

The edit is kept only if all of these hold:

- The prose check (`checks/prose.cjs`) finds no new pattern in the added lines. It found 0 hits in 19 sessions (FINDINGS.md), so it is only a floor.
- No added sentence runs over 30 words, and no capitalised abbreviation appears before it is defined. Both are script checks.
- The edit adds at most 40 lines.
- The doc stays under 1,500 lines. A longer doc gets a proposal to split it, and no edit. The BIBLE is about 156k tokens, and every session told to read it carries that on every turn.
- The doc did not change while the job ran (hash checked before and after).

A kept edit goes to the git watcher as its own commit, "docs: <doc> after task <id>". A refused edit is reverted and written to the ledger with the reason. Any trigger that fails twice is parked for the owner and never retried. That limit comes from the unbounded end-of-session gate, which refused 251 times and used 12.1M tokens in one probe.

### Which docs it may touch

Only docs that are committed, unchanged in the working tree, and listed by no open task. Otherwise the job waits for the next check. Listing a doc in a task does not lock it for other sessions, and the performance notes ask for the instructions to say so. The watcher holds back anyway, because it is the one writer that can always wait.

## Technical debt ledger

At each commit the watcher already has the diff, so it runs the existing end-of-task checks on that commit. This needs a small change: `checks/run.cjs` must compare a given commit with its parent, as well as the working tree with the last commit. One line per commit goes into `debt.jsonl`:

- new duplicate blocks, complexity share before and after, and new dead code;
- code files over 700 lines (near the 800 limit) and docs over 1,500 lines;
- stale doc references;
- hours the work sat uncommitted;
- tokens the watcher spent on that commit.

`watch.js report` prints the weekly trend, so "the code feels messier" becomes a number per week. It costs no tokens.

## Memory and running out of context

### For the watcher

The watcher has no conversation, so it cannot run out of context. Its memory is files.

- The ledger holds one JSON line per job or commit. A job's brief carries the last 20 lines and any items waiting for the owner. The cut is a fixed rule with no model summary. Fan et al. (cited in FINDINGS.md) found rule-based trimming beat model-written summaries on efficiency.
- Task records are the project's own memory, already written by every session.
- The watcher does not write to the assistant's auto-memory (`MEMORY.md`). That belongs to the owner, and a background writer would fill it with noise.

### For the working sessions (optional part of the pack)

Two hooks help a long main session keep its place when Claude Code compacts its context:

- Before compaction (`PreCompact`), a script writes a handoff of at most 15 lines: the open task's id, goal and plan, the files changed since the last commit, and the last 5 ledger lines.
- After compaction (`SessionStart` with source `compact`), the same script puts that handoff back as one note.

The task, its plan and the list of uncommitted work then survive the summary. A script writes them, so they do not depend on what the model recalls.

### Cost

These are estimates for the trial to measure.

| Part | Estimate |
|---|---|
| Idle watcher | 0 tokens; one Node process reading git every 30 seconds |
| Commit for a task with a record | 0 tokens |
| One doc job | 100k–400k tokens, mostly cache reads (a brief of about 15k tokens, about 8 model steps) |
| A day with 5–10 finished tasks | up to about 4M tokens |
| Main sessions, 7–14 November | 8.1B tokens re-read over 8 days, about 1B a day |

Up to 4M tokens a day is under 0.5% of what the main sessions re-read.

## Off by default

Three switches, all off until the owner turns them on:

1. Install. The watchers ship as `packs/watchers/` in the harness. A plain `node tools/install.cjs` does not install their hooks; `node tools/install.cjs --with watchers` does. The installer refuses unknown options today, so this needs one new option.
2. Repository. `watch.js on --git propose --docs` writes `watchers.json` for that repository only. Without the file, or with `"enabled": false`, every pack hook exits at once and prints nothing.
3. Process. `watch.js start` starts the background program, and `watch.js status` and `watch.js stop` check and stop it. No hook, installer or scheduled task ever starts it. It stops itself after 8 hours with no change in the repository, and it does not come back after a reboot.

`HARNESS_WATCHERS=off` in the environment turns every watcher off on the machine, whatever a repository says.

An assistant runs `watch.js on` or `watch.js start` only when the owner asks in that conversation. Turning on commit mode is the owner's standing request to commit in that repository. Propose mode asks for a yes per commit, which fits the global rule "commit only when the user asks".

A repository's watcher state lives under `.git/harness/`: `watchers.json`, `ledger.jsonl`, `debt.jsonl` and `proposals/`. Inside `.git` it is never committed and never shows in git status. A ledger in the working tree would itself count as uncommitted work.

## What could go wrong

| Risk | Guard |
|---|---|
| The watcher commits half-done work | Only files a finished task declares, and only if unchanged since `finish` |
| A commit sweeps in another session's files | Files listed by another open task are left out, as `finish` already does |
| Two writers on one doc | Edits only clean docs no open task lists; hash checked before and after; the Edit tool refuses a stale file |
| Doc churn or bloat | Edits only where a stale name was found; at most 40 added lines; never creates a doc |
| Plain English slips | Rules in every brief; prose, sentence-length and abbreviation checks before an edit is kept |
| Cost runs away | Per-job budget and 10-minute limit; a daily token cap (default 5M); one job at a time; a trigger that fails twice is parked |
| A secret gets committed | .gitignore respected; secret-like names and files over 5 MB refused |
| The watcher is left running and forgotten | Stops after 8 idle hours; the session-start note says it is on |
| Codex sessions | The watcher reads the shared task board, so tasks Codex finishes are committed too. Jobs run on Claude only at first, because the cost line can read Claude's transcripts and not Codex's |

## How to tell if it works

A one-week trial on one real project, compared with 7–14 November:

| Measure | 7–14 November | Target |
|---|---|---|
| Time from a task finishing to its commit | not measured; longest gap between commits 94 hours | under 1 hour |
| Uncommitted files at session start (median) | to measure at trial start | under 5 |
| Stale doc references | to count at trial start | falling |
| Prose patterns per 1,000 words in changed docs | to measure | no rise |
| Watcher tokens per day | none | under 1% of main-session tokens |
| Watcher doc edits the owner reverts | none | at most 1 a week |

At the end, a blind reviewer answers the Study 2 audit questions (8 questions answered from the repository alone) for the trial week and for the week before. The harness already uses that test for "can a stranger follow what happened".

## Build steps

Each step is one harness task: built and tested in `harness/` in this repository, committed, then deployed with `node tools/deploy-harness.cjs`. Tests run in throwaway repositories with a throwaway home.

1. Remind mode with no background process: session start and `finish` show uncommitted files and hours since the last commit. The performance notes ask for this fix on its own, so it could go in the core instead of the pack.
2. `finish` records a hash for each file it lists.
3. `watch.js` with on, off, start, stop and status; the 30-second check; the ledger; the git watcher in propose and commit modes; the backlog proposal.
4. Docs watcher step 1 and the stale-reference count, with no model. Run it for a few days to see how often it would fire.
5. Docs watcher jobs: the brief, the tool limits, the job-only hook and the step 3 checks.
6. The debt ledger and `watch.js report`.
7. The compaction handoff hooks.
8. The one-week trial, then the results into FINDINGS.md.

Steps 1–4 use no model. If the work stops there, the owner still gets commit reminders, safe commits built from records and a stale-doc count.

Each program stays under 800 lines by splitting into `watch.js` (commands), `poll.cjs` (the check loop), `git-keeper.cjs`, `docs-keeper.cjs`, `job.cjs` (runs `claude -p`) and `brief.md` (the job brief).

## Decisions for the owner

1. Should a watcher ever offer itself? Recommended: no. The other choice is one offer per repository at session start, with a "no" remembered.
2. Once on, should the git watcher start in propose or commit mode? Recommended: propose for the trial week.
3. Should remind mode (build step 1) go in the core for every repository, or only in the pack?
4. Should `debt.jsonl` stay in `.git/harness/` (private to one clone), or be committed so the trend travels with the repository?
5. Which project runs the trial?
6. The owner has run a watcher setup like this before. It is not in this repository. If it is somewhere else, comparing it with this design would show what to keep.
