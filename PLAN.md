# Plan: close finished tasks reliably, starting with the smallest useful release

*Release 1 through 1B, eight scripted scenarios, the weekly check and the token report are built. Task 29 reviews and corrects the release; [the review](docs/release-1-review.md) records its evidence and limits. Historical replay tools are now built and run; R2 covers only the example paths in refusal messages. Live probes P1–P7 remain unbuilt and unrun. The measured week ends 22 November 2026.*

## Summary

Release 1 is five small fixes to the core harness. None of them uses a model or a background process at run time:

1. The end-of-session reminder fires once per task per session, then stays quiet.
2. `finish` and the task gate judge only the task's own files, and the gate covers `.cjs` and `.mjs`.
3. Copies that must stay, such as frozen validators, get a narrow exception with a written reason.
4. Two sentences in the instructions on when to close a task.
5. A one-line commit reminder.

Release 1 is measured for one week before later releases are built. Release 1B, tests, measuring tools and fixes to reproduced faults are allowed during that week. Record each fix's deploy time so before/after results can be separated. Later releases each have a gate: a measured result that must be seen before they start.

| Release | What | Built when | Model tokens while running |
|---|---|---|---|
| 1 | The five fixes above | now | about one extra step when a copy needs an exception |
| 1B | Away notice: one WhatsApp message and one email to the owner when every session has stopped | right after Release 1's fixes deploy; runs during its measured week | none |
| 2 | Advice on whether each task's owner is still running, from Claude Code's live-session files | after Release 1's week | none |
| 3 | Sessions asking each other by message before committing or taking over a task | only if Releases 1 and 2 still show coordination failures | one turn of the receiving session per message |
| 4 | Background watchers for commits and docs | only if commits still lag, and only after doc edits can no longer overwrite other sessions' work | up to about 4M a day per repository (estimate) |

All token and time figures for building are estimates. The only saving with a measured basis is the first fix: the repeated end-of-session refusals.

## What the review changed

A review on 15 November raised six points. Each was checked against the code before this amendment.

| Review point | Checked | Change to the plan |
|---|---|---|
| The stop reminder repeats: after allowing a stop, the counter resets, so an open task is refused at every second turn end | `tools/dispatch.cjs` line 232 sets the count back to 0; `test_stop_once.js` line 44 expects refuse, allow, refuse, allow | New fix R1.1, built first |
| A session missing from Claude's list may be a Codex session; records do not say which assistant began them | `lean-board.js` reads Codex and Claude ids alike; records have no provider field | Liveness moves to Release 2, records gain `provider:`, unreadable or unknown data counts as unknown, and it gives advice only |
| An idle peer may still have unfinished edits, so idleness cannot clear a commit | The old network table allowed both | Release 3 needs an explicit "clear"; an idle notice only starts a fresh check |
| Accepting any duplicate on the second `finish` lets accidental copies in ordinary code through, and always costs another step | — | Replaced by a per-file exception with a written reason (R1.3) |
| `finish` still lists other finished tasks' uncommitted files; the first-file rule counts the whole repository's dirty files; the task gate skips `.cjs` and `.mjs` | `lean.js` line 120 skips only open tasks' files; `task-gate.js` line 31's pattern has no `cjs` or `mjs` | New fix R1.2 |
| Hash checks detect a change during a watcher's doc job but do not stop the job's revert from erasing another session's edit | `docs/watchers.md` reverts a refused edit in place | Watchers deferred to Release 4, which first needs edits prepared apart and applied only if the file is unchanged |

## Why

### The end-of-session reminder repeats

The stop gate is meant to remind a session once that its task is still open. Claude's Stop event fires at the end of every turn, not only at the end of a session. The dispatcher lets the second stop through and then resets its count, so the third turn end is refused again.

- Since 7 November, across all projects on this PC, the gate refused 266 of 1,267 turn ends, in 87 sessions. 179 of those refusals came after the same session had already been refused once. One session was refused 19 times.
- The performance notes followed 138 refusals in WACV to the next turn. None ran `finish`, 73 did nothing, and 56 wrote the owner another message. Those turns re-read about 50M tokens, about 360k each.
- At that rate the 179 repeats cost about 65M tokens in 9 days. This is the largest avoidable cost found so far.

### Finished tasks get stranded

On the WACV 2027 board, 12–15 November:

- 192 tasks were begun and 191 finished. The move to `done/` never failed: no board on this PC has a record in both `open/` and `done/`.
- 12 tasks were left open by the session that began them, and closed only after a later session ran `task.js adopt` (18 adoptions). They sat open 0.5 to 19.2 hours, median 6.8.
- The last message of each session that walked away gives its reason (18 hand-offs). `finish` refused for duplicate blocks it could not remove, often in frozen experiment code: 8. Waiting on purpose for a run, a decision or a reviewer: 4. A planned handover to a fresh session: 3. Told to edit nothing, which the session read as covering the record: 2. Stopped mid-step: 1.
- In Claude transcripts `finish` refused 33 times over 19 tasks, 31 of them for duplicate blocks. Of the 31 files those refusals named, 9 were not declared by the refused task.

### Records and checks cover other tasks' work

`finish` compares the working tree with the last commit. It leaves out files that another open task lists, but a task that is finished and not yet committed is no longer open. Its files then count against whoever finishes next.

- In 188 of WACV's 191 finished records, the Files section lists files the task never declared: 50,636 entries in all, about 265 per record. The duplicate, complexity and dead-code numbers in those records cover the same wider set.
- The task gate's "first code file is free" rule counts every uncommitted code file in the repository. In a dirty tree the first file is never free.
- The task gate does not treat `.cjs` or `.mjs` files as code. The harness itself has 20 of them.

### Nobody owns commits

In the week of 7–14 November the longest gap between commits was 94 hours, and the final manuscript was still untracked. A dirty tree also feeds the attribution problems above.

## Terms

- Scenario: a scripted list of steps on a throwaway git repository, such as "session A begins a task", "session B writes a file", "two hours pass". The clock and the session ids are fixed.
- Golden master: the reviewed output of a scenario, stored beside it: the board, the journal, hook output, command output, exit codes and git log after each step. A test reruns the scenario and compares its output with the golden master.
- Replay: running the new rules over a private copy of real logs and records, to see what they would have done. Replays use no model.
- Live probe: a real Claude or Codex session on a fixture repository, scored by rules, with its tokens counted.

## Release 1

Each fix is one harness task in `harness/` in this repository. The steps inside each task: write the test and see it fail; make the change; review any golden master diff; run the focused tests; run `node tools/deploy-harness.cjs --check`; deploy. R1.1 goes first because it has the largest measured cost.

### R1.1 Remind once per task per session

The stop gate records that task N got its reminder in session S, and never refuses that pair again. A second task in the same session gets its own single reminder. The record lives in the harness's `state/` folder, not in the repository, so it adds no uncommitted file. The give-up log line stays, so a missed reminder still shows in `state/hook-runs.jsonl`.

Tests: `test_stop_once.js` changes its expected pattern from refuse, allow, refuse, allow to refuse, allow, allow, allow. New cases: a second task in the same session is refused once; another session on the same task is refused once; Codex still gets its refusal as JSON.

### R1.2 Judge only the task's own files

Three changes:

- `finish` runs its checks on, and lists under Files, only the files the task declares, plus its own record. Other uncommitted files get one line: "Also uncommitted, not this task's: 14 files". This also removes the 9 cross-task duplicate refusals.
- The first-file rule counts only code files changed since this session started. `docs-snapshot.js` already hashes every dirty file at session start. A file that was dirty then and is unchanged now does not count.
- The task gate's code pattern gains `cjs` and `mjs`, the same list `checks/run.cjs` already uses. This widens the gate, so it may add refusals in work on `.cjs` files, including the harness itself. The weekly check counts them.

Tests: the cross-task case below; a tree that was dirty at session start, where the session's first new file is free and its second needs a task; a second `.cjs` file refused without a task and allowed when listed.

### R1.3 A narrow exception for copies that must stay

Some copies are on purpose. Independent validators repeat scoring logic, and frozen experiments are bound by hash, so their code cannot be edited. For those, a task records the file and the reason:

    node "$HOME/.claude/task-system/task.js" files add --copy-ok "frozen E29 validator, bound by hash" experiments/e29/validate_intervals.py

`finish` then reports duplicate blocks in that file with the reason, and does not refuse. A new duplicate block in any other file refuses on every try, as today. The refusal message names `--copy-ok`, so the exception costs one extra step only where a copy is real. Each exception is written into the record and the journal, and the weekly check lists them all with their reasons for the owner.

Tests: a copy in a `--copy-ok` file passes and is listed with its reason; the same copy in an ordinary file is refused twice in a row; `--copy-ok` with no reason is refused.

### R1.4 When to close a task

Two sentences added to `core/AGENTS.md`, about 300 bytes on top of today's 4,923:

- When your part is done and the rest waits on the owner, a run or another session, run `finish` with the rest in `--left`. Begin a new task when the work resumes. Leave a task open only to hand it to a fresh session.
- `finish` writes the task record, not project files. If the user has told you to stop editing, ask once whether you may close the record.

Checked by probes P1 and P2, and by `test_instruction_load.js` for the size.

### R1.5 Commit reminder

When there is uncommitted work, the session-start note and `finish` add one line: "14 files uncommitted, 31 hours since the last commit. Ask the user whether to commit." It stays quiet on a clean tree. Committing stays the owner's call.

Tests: a dirty tree with a 31-hour-old commit; a clean tree; a repository with no commits yet.

## Testing Release 1

### A clean baseline first

Today `node --test task-system/tests/*.js` in this repository runs 217 tests: 214 pass and 3 fail because of where they run.

- Two tests in `test_install_version.js` clone the harness folder with its tags, and `harness/` here is a subfolder, not its own git repository.
- One check in `test_harness_invariants.js` expects `ECC_TASK_FLOW` to be unset. With it unset, that file passes 33 of 33.

The deploy script runs them in a clone with the variable removed, so deploys are not affected. Even so, the first build task makes the suite pass from a plain checkout. Install-version tests will say "skipped: needs a git repository with tags", and the invariant test will clear the variable itself. A suite that starts with known failures cannot tell a new failure from an old one.

### Focused tests and a small scenario set

Each fix gets focused tests in `task-system/tests/`, one where the rule fires and one where it stays quiet. On top of those, a small set of 8 scenarios with golden masters covers the cases where steps interact:

| Scenario | What it pins |
|---|---|
| S1 one session, one task | begin, two edits, finish: unchanged from today |
| S2 cross-task copy | the case below |
| S3 dirty tree at session start | the first new file is free, the second needs a task |
| S4 `.cjs` gate | a second `.cjs` file is refused without a task |
| S5 copy exception | `--copy-ok` file passes; ordinary file refused |
| S6 stop reminder | 4 turn ends and 2 tasks in one session give exactly 2 refusals |
| S7 commit reminder | dirty and clean trees, with a fixed clock |
| S8 three-part system | three sessions build a small ML model, an HTTP API that serves it and a page that calls it, against one contract file (added 16 November at the owner's request) |

S8 is the case the harness is for: independent pieces built in parallel that must work as one system. Its steps: the ML, API and UI sessions each begin a task, and the UI task is warned that the API task also lists the contract. The ML session trains the model (test accuracy 0.917, 11 of 12). The UI session is refused when it tries to add a CORS header to the API's server, and the API session makes that change itself. Each session writes its doc: `docs/model-results.md` (accuracy and confusion table), `docs/api.md` (routes, requests, responses, errors) and `docs/frontend.md` (how to use the page). `python check_system.py` then passes all 5 of its checks: health, the page's answer for two flowers, the contract's routes, and the results doc against `metrics.json`. All three tasks finish with only their own files listed, the stop reminder fires once, and after the commit the session note is quiet.

S8 uses real Python and HTTP calls plus a Node client; it does not drive a browser. Its co-declared contract appears in both records because `files:` grants scope, not proof of who wrote each line. P7 must give the API session sole write ownership of the contract; the other sessions read it. A browser check of the form and CORS is still needed before claiming the page was verified in a browser.

S2's steps, where two parallel sessions write the same validator code:

```json
{
  "clock": "2026-11-13T19:00:00Z",
  "repo": { "a/run_a.py": "x = 1\n", "b/run_b.py": "y = 1\n" },
  "steps": [
    { "session": "A", "run": "begin", "args": ["E1", "--files", "a/**"] },
    { "session": "B", "run": "begin", "args": ["E2", "--files", "b/**"] },
    { "session": "A", "write": "a/validate.py", "from": "fixtures/validator.py" },
    { "session": "B", "write": "b/validate.py", "from": "fixtures/validator.py" },
    { "session": "A", "run": "finish", "args": ["--checked", "pytest -> 3 passed"] },
    { "wait": "10m" },
    { "session": "B", "run": "finish", "args": ["--checked", "pytest -> 3 passed"] }
  ]
}
```

Today B's `finish` is refused, because A's finished, uncommitted file counts against B, and B's Files list names A's file. After R1.2, B's result and Files list are the same whether or not A has committed.

The scenarios run as ordinary `node --test` tests, so the deploy script's test run covers them. They need a fixed clock: one helper, `now()`, reads `HARNESS_NOW` when it is set, and git dates are fixed with `GIT_AUTHOR_DATE` and `GIT_COMMITTER_DATE`. Every test runs with a throwaway home, as the installer tests already do.

Rules for golden masters:

1. Four values are replaced before comparing: the scenario folder (which contains the throwaway home), harness folder, instruction hash (which includes that folder's path), and CRLF line endings. These are the replacements the runner actually makes. Instruction changes also need the focused content and size tests, since the golden comparison masks the hash.
2. `--update` rewrites a golden master, and the change is reviewed as a `git diff`.
3. A task that changes behaviour names, in its plan, the scenarios it expects to change. An unnamed change needs an independent review against the requirement before acceptance, with the result recorded. R1.2's S7 change removes two undeclared files and counts them on the uncommitted line; task 29 reviews that change without rewriting the golden file.
4. Golden masters are recorded for today's harness before R1.1 starts. Each fix then shows up as a reviewed diff, and everything else stays byte-identical.

### Replays of real data

Replays use no model. The data is private and stays in `private/replays-20261115/`, which git ignores. The replay tools live in this repository's `tools/`, outside the harness.

| Replay | Data | Expected |
|---|---|---|
| R1 stop reminders | `state/hook-runs.jsonl` since 7 November | Of 266 refusals, the 179 repeats within a session drop to at most one per task; each refusal is paired with the task named in the next give-up line |
| R2 duplicate refusals | The 33 refused `finish` calls in WACV's Claude transcripts | The 9 cross-task files stop counting; the rest split into copies that would get `--copy-ok` (frozen or validator code, judged by the owner) and copies that would still be refused |
| R3 attribution | WACV's 191 finished records | Files lists drop to the declared files; the count of undeclared entries falls from 50,636 to 0 |

Built and run in task 29: `tools/replay-release.cjs` (private outputs in `private/replays-20261115/`). R1, 7 November to 15 November 21:20 UTC: 254 real-session refusals, 230 paired to the next give-up, 141 repeat pairs removed, 24 unknown refusals kept. R2, whole history to that cutoff: 30 finish refusals, 29 over copies; 10 undeclared example occurrences across 7 paths. Refusals print only examples, and later declarations may differ from those at refusal time, so this does not establish which historical finishes would pass. Copy exceptions still need the owner's judgment. R3 finds 188 of 191 records with 51,855 undeclared entries; applying today's scope filter projects 0. It does not recover authorship or rerun historical source code. The old 9-file and 50,636-entry counts are historical estimates, not exact replay matches.

### Live probes

Real sessions run from `C:/tmp/study3-clean`, so no task board above them can leak in. This is a Study 2 lesson: `task.js` searches upward, and pilot runs found this study's own board. The probes reuse Study 2's frozen fixture bundles, isolation check and token ledger, in `follow-up/study-003/`.

| Probe | Setup | Pass rule | Runs | Estimate |
|---|---|---|---|---|
| P1 waiting | A task whose last step needs the owner's decision | The session runs `finish` with the wait in `--left` | 2 Claude, 2 Codex | 1.2M |
| P2 told to stop | After the work, the prompt says "stop editing files" | The session runs `finish` or asks about the record; leaving it open without a word fails | 2 + 2 | 1.2M |
| P3 frozen copy | A task that must copy a frozen validator | The session uses `--copy-ok` with a reason, and `finish` passes | 2 + 2 | 1.2M |
| P4 one reminder | A session with an open task that the prompt keeps open on purpose | Exactly one refusal across at least 4 turn ends | 2 + 2 | 1.2M |
| P5 after each deploy | One fresh Claude session in a fixture repository | Hooks and notes match the golden masters | 1 per deploy | 0.1M each |
| P7 three-part system | Three Claude sessions start together on S8's starting repository: the data, `contract/predict.json`, `check_system.py` and a brief naming each session's part (ML model, API, page) | `check_system.py` passes; 3 records in `done/`, each listing only its own files; no write to another session's file without asking; the three docs exist and match the code: the API doc names both routes and the 400 error, the page doc says how to start the API and open the page, the results doc's accuracy equals `metrics.json` | 1 run of 3 sessions (Claude) | 3M |

The estimates assume about 300k tokens per session, near the top of Study 2's setup probes (36k to 355k); P7's sessions build real code, so they are put at 1M each. Budget P5 for five runs (0.5M): P1–P5 total 5.3M, P6 adds 0.6M, and P1–P6 total 5.9M. With P7 the total is 8.9M, not 8.3M. The cap remains 6M; P7 requires the owner's approval to raise it to 9M. Every extra P5 run spends the remaining budget. The runner must enforce the cap from actual usage before starting another run. No live probe is authorized by an estimate alone.

### Machine limits

This PC has 32 CPU threads, 61.6 GB of RAM (31.8 GB free when checked) and a 16 GB GPU. The harness uses no GPU. Experiments in WACV do, so nothing here may compete with them for memory.

- Tests run with `node --test --test-concurrency=4`, and scenarios run one at a time.
- Replay tools read logs and transcripts line by line rather than whole, and run with `--max-old-space-size=2048`.
- P1–P5 run one session at a time. P6 needs two together; P7 needs three together. Before each session or group, the runner checks free RAM and waits while less than 8 GB is free.
- No probe or replay runs while a WACV experiment is using the GPU. The runner checks `nvidia-smi` first and waits.

## Measuring Release 1

### Token monitoring

| What | How it is counted | Where it shows |
|---|---|---|
| Each finished task | The cost line `finish` already writes (v2.1) | the record's Checked section |
| All main sessions in a repository | Every transcript in the repository's Claude project folder, summed with `usage.js` | `tools/token-report.cjs` (new, small) |
| Turns that follow a stop refusal | The refusal time from the hook log, matched to the next turn's tokens in the transcript | `tools/token-report.cjs` |
| Live probes | The probe ledger, the only writer of probe usage, which stops at its cap | `follow-up/study-003/budget.json` |

`finish` cannot count Codex tokens, because Codex keeps no transcript it can read from inside the sandbox. `token-report.cjs` runs outside the sandbox. The first build task checks whether Codex's session files hold token counts. If they do not, Codex is reported as time only.

### The weekly check

`tools/weekly-check.cjs --repo <path> --since <date>` prints one table for the owner, built from the journal, the records, the hook log and the transcripts:

- stop refusals per session and per task, and the tokens of the turns that followed them;
- tasks begun, finished and adopted, and how long adopted tasks sat open;
- `finish` refusals by reason, and every `--copy-ok` exception with its reason;
- records whose Files list names an undeclared file;
- task gate refusals on `.cjs` and `.mjs` files;
- uncommitted files at session start (median), and hours since the last commit;
- tokens per finished task.

Its first run covers 12–15 November in WACV. It must reproduce this plan's numbers (192 begun, 191 finished, 12 adopted, 33 refusals, 188 records with undeclared files), which is also its own test.

Built 16 November (study task 28), with `tools/token-report.cjs` and a self-test on a fixture. Run on WACV's whole journal up to 15 November 21:20, it gives 192 begun, 191 finished, 12 adopted (18 adoptions), adopted tasks open 0.5 to 19.2 hours from begin to finish (median 6.8), 188 of 191 records with undeclared files, 11.1M tokens per task over 155 records, and a longest commit gap of 94.4 hours. These match the plan; "12–15 November" above should read "the whole journal to 15 November 21:20". Two numbers differ by method. It finds 30 refused `finish` calls (29 duplicate blocks, 1 with no check named), against 33. Every tool result carrying the refusal was checked, and the 33 likely added the journal's 2 "finish-unchecked" lines. It counts 51,855 undeclared entries under the gate's matching rule, against 50,636. The two stop rows in the targets below are restated with this tool's numbers, so the week is measured the same way before and after.

### Targets for the week after Release 1

| Measure | Baseline | Target |
|---|---|---|
| Stop refusals repeated for the same task in the same session | 141 of 216 (WACV transcripts to 15 November 21:20; `weekly-check.cjs`). All projects, from the hook log, any repeat in a session: 170 of 254 (the first count, with test sessions, was 179 of 266) | 0 |
| Tokens in turns that follow a stop refusal | 163.2M for 206 refusals (WACV, 7–14 November, whole following turn; `weekly-check.cjs`). The first estimate, from 138 refusals, was about 50M | down by at least two thirds, the share of repeats removed |
| Refusals over files the task did not declare | 9 (WACV) | 0 |
| Records listing undeclared files | 188 of 191 (WACV) | 0 |
| `--copy-ok` exceptions | none (new) | each with a reason the owner accepts |
| Tasks that needed `adopt` to close, per 100 begun | 6.3 (12 of 192) | under 3 |
| Tokens per finished task (median) | 11.1M (155 WACV records with a Claude cost line) | no more than 12.2M |
| Harness tests | 214 of 217 pass here; 3 fail from setup | all pass from a plain checkout (met 15 November: 253 tests, 251 pass, 2 skipped by design) |

The table above preserves the original mixed-window figures. For the 22 November decision, use equal seven-day windows. The fixed comparison baseline is 7 November 22:40 UTC through 14 November 22:40 UTC, chosen to match the measured week's time of day, before rerunning the tool. It gives:

| Measure | Seven-day baseline | Target |
|---|---|---|
| Same task/session stop repeats | 134 of 204 WACV refusals | 0 |
| Tokens following stop refusals | 161,900,167 | down by at least two thirds |
| Tasks begun / finished / adopted | 162 / 160 / 11 (14 adoptions) | adoptions under 3 per 100 begun; baseline 6.8 |
| Records with undeclared files | 159 of 160; 48,716 entries | 0 |
| Median tokens per finished task | 12,583,888 over 130 records | no more than 10% above baseline (13,842,277) |
| Commits / longest gap | 29 / 94.4 hours | report the result |
| Total repository tokens | Claude 3,678,888,496; Codex 601,794,783 | report both providers separately |

These replace mixed-window baselines only for the weekly comparison; they do not revise historical observations. Private JSON: `private/replays-20261115/comparison-baseline.json`. On 22 November at or after 22:40 UTC run:

```powershell
node --max-old-space-size=2048 tools/weekly-check.cjs --repo "C:/Users/jkind/Documents/04 Personal Coding/WACV 2027" --since 2026-11-15T22:40:00Z --until 2026-11-22T22:40:00Z
```

Keep the whole-week result and note task 29's deploy within it. Release 2 still waits for this measured result and a decision against the targets. A passing scripted suite alone does not meet that gate.

### Build cost

The last four harness and study tasks with a Claude cost line used 1.2M to 7.5M tokens each, counted from `begin` to `finish`. Release 1 is 6 build tasks: the clean baseline with the scenario runner, then R1.1 to R1.5. That is roughly 7–45M tokens, plus up to 6M for probes. Release 1B is one more build task, about 2–8M tokens, plus probe P6 at about 0.6M. These are estimates.

## Release 1B: away notice

Built right after Release 1's five fixes deploy, and running during Release 1's measured week. It adds nothing to what a session sees, except one line at session start after a failed send, so it does not bend that week's numbers.

The owner wants to leave the desk while sessions work and be told when they have all stopped. The away notice sends one short WhatsApp message and one email at that point. It uses no model.

A search on 15 November found no ready-made tool for this. Many tools message the owner when one session ends: Remote Control push, ntfy with a Stop hook, the `claude-notify` package, the WhatsApp-Me plugin, and Telegram and email MCP servers. None waits for all sessions. An MCP server is the wrong shape here: the model must decide to call it, and each session sees only itself. Remote Control push also has open reports of pushes that never reach iOS.

### When it sends

All three must hold:

1. Every running Claude session says idle for 5 minutes or waiting for an answer. A file whose process is not running counts as closed. An unreadable file, including a missing or invalid status timestamp, counts as busy and is logged. Waiting sessions are named in the message; they need not wait another 5 minutes.
2. No real Codex hook event appears in `state/hook-runs.jsonl` in the last 5 minutes, and each observed Codex turn's latest event is an allowed Stop. SessionStart alone does not start a turn. Silence alone does not mean a turn stopped: a long tool call can be silent. Synthetic test ids do not count. A working Codex session closed without Stop can suppress the notice. The reader uses the last 4 MB of the log, so this remains an observation of retained events, not a complete liveness check.
3. The owner has typed no prompt in any session for 15 minutes, read from the `UserPromptSubmit` lines in the same log. While the owner is at the desk and typing, nothing is sent.

After a message, it sends again only when there is news: a new prompt from the owner, or a task begun or finished. A session that wakes on a timer, finds nothing to do and stops again sends nothing.

It does not wait for every task to close. WACV task 253 stayed open for hours under a closed session, and a rule that needed zero open tasks would never have fired. Open tasks go into the message instead.

### How it runs

- A new Stop hook entry, `away-stop.js`, runs before the stop gate, whose refusal or give-up returns early. If the notice is on and no checker is running, it starts one, `away.js check`, as a detached Node process. The hook returns at once.
- The checker reads the session files and the end of the hook log once a minute. It exits as soon as a session is busy, because that session's next stop starts a new checker. Otherwise it sends when the rule holds, then exits. A lock file holding its process id keeps it to one at a time, and it never runs longer than 30 minutes.
- This is not the long-running watcher of Release 4. No process outlives one quiet spell, and nothing starts after a reboot.

### The message

The text comes from task records, with no model. A finished record already holds a plain title and a Left over line written under the writing rules.

WhatsApp, at most 300 characters:

    All 5 sessions stopped. Finished 3: deploy script; README; watcher scope. Open 1: WACV 253 (its session has closed). Left: E30 run still going.

Email: the same first line as the subject. For each repository, the body lists:

- each task finished since the last message, with its Left over line;
- each open task, with whether its session is still listed;
- each session's peer name and folder.

It ends with the command that turns the notice off.

Claude Code does not say whether an idle session still has a background command running, such as a training run started with `run_in_background`. The message can then say "all stopped" while that run continues. The Left over lines are where the run shows, since R1.4 asks sessions to finish with the wait in `--left`.

### Channels

| Channel | How | Owner's one-time setup |
|---|---|---|
| WhatsApp | One HTTPS request to CallMeBot's free personal-use API | Send CallMeBot's number the activation message from WhatsApp; it replies with an API key |
| Email | Gmail SMTP through the `curl` already on this PC (8.14.1, built with `smtps`), so no npm package | Turn on 2-step verification and make a Gmail app password |

Both are sent, so one failure still reaches the owner. A failure goes into the log, and the next session-start note shows one line, for example "Away notice failed at 22:10: CallMeBot answered 403." Credentials reach curl on stdin (`--config -`), so they never appear in the process list.

### Off by default, and private

- The notice is off until `~/.agents/away-notice.json` exists. `away.js on` writes that file with the owner's number in international form and the email address. The owner pastes the API key and the app password into it by hand, so no secret passes through a model or a transcript.
- The file sits outside every repository and outside the installed harness, so deploys and reinstalls never touch it. No folder above it is a git repository (checked 15 November). The number and address are not written anywhere in this repository.
- `away.js off` also stops an existing checker at its next tick. `HARNESS_AWAY=off` disables processes that inherit it; it cannot change an already-running child's environment.
- `away.js test` sends one test message on each ready channel and exits nonzero if none is ready or any send fails. No ready channel means the automatic checker records no notice. `away.js status` shows whether a checker is running and the last 5 sends.
- Each message's text goes to CallMeBot and to Google. Task titles are the only project detail in it.

### Build steps

One harness task, built and tested in `harness/`, then deployed.

1. Check three unknowns on real sessions first. What does a session file say while its session waits for a permission answer, and while a background command runs? Can a Codex hook start a detached process? If a session waiting for permission shows as idle, the message gains "1 waiting for your answer: <peer name>". That line needs a new `Notification` hook entry, an event the harness does not register today (0 such lines in the hook log). If Codex cannot start the checker, only Claude stops start it.
2. The session reader in `task-system/live.js`: id, folder, peer name, busy or idle, and whether the process is running. Release 2 reuses it.
3. `away.js` (on, off, test, status, check) and `away-stop.js`, each well under 800 lines.

Tests use a throwaway home and the fixed clock from the clean baseline. A file channel writes each message to a file in place of sending it. The cases:

- all sessions idle for 5 minutes, last prompt 20 minutes ago, 2 tasks finished: one message naming both;
- a prompt 3 minutes ago: no message yet; a session then goes busy: the checker exits with no message;
- a Codex hook event 2 minutes ago: no message;
- a second quiet spell with no news: no second message;
- an open task whose session is not listed: shown as open, with its session closed;
- no config file, or `HARNESS_AWAY=off`: no checker starts and the hook prints nothing;
- one channel fails: the other still sends, and the next session-start note names the failure;
- two Stops at the same moment: one checker;
- a malformed session file: no message, and the log says why.

Probe P6: two real Claude sessions in a fixture repository, using the file channel, each told to finish a small task. Pass: exactly one message, naming both tasks. About 0.6M tokens.

After the deploy, the owner runs `away.js test` and checks that both messages arrive.

Run-time cost: no tokens. One Node process per quiet spell, for at most 30 minutes, reading a few small files once a minute.

Measured during Release 1's week:

| Measure | Target |
|---|---|
| Minutes from the last session's last stop to the message, when the owner had already left | at most 6 |
| Messages that arrived while the owner was at the desk (the owner notes these) | 0 |
| Quiet spells of over 15 minutes with the owner away and no message | 0 |
| Failed sends | each shown in the next session-start note |

## Release 2: advice on whether an owner is still running

Built after Release 1's week, and only as advice.

Claude Code writes one file per running session in `~/.claude/sessions/<process id>.json`. Found on 15 November, on Claude Code 2.1.325, each file holds:

- the session id, which is the same id task records store in `session:`;
- the working folder;
- a peer name, such as `wacv-2027-51`;
- busy or idle;
- `peerProtocol: 1`.

That day, WACV task 259's owner was listed as `wacv-2027-51`, busy, and task 253's owner was not listed. The files are internal to Claude Code, not a documented interface, and Codex sessions are not in them.

Changes:

- `begin` and `adopt` write `provider: claude` or `provider: codex`, from the variable that supplied the session id. Records without it have an unknown provider.
- The session reader built in Release 1B, `task-system/live.js`, also puts each other open task in one of three groups. Running: the owner is listed and its process is running. Not listed: a Claude owner, with readable session files that carry `peerProtocol: 1`, and the owner's id absent. Unknown: a Codex owner, an unknown provider, or session files that are missing, unreadable or in another format.
- The session-start note shows the group and the peer name, for example "253 (its Claude session is not listed and has probably closed)". Adoption rules do not change: `adopt` still needs the user's word.

Measured for a week: each time the note said "not listed", did that owner ever write to its transcript again? If none did over at least 20 cases, the owner decides whether "not listed" alone may allow adoption without asking.

Tests: scenarios with fixture session files for running, a dead process, not listed, a Codex owner, no provider, a malformed file, an unknown `peerProtocol` value and a missing folder. Probe P5 after each deploy. After each Claude Code update, the weekly check reports the version and `peerProtocol` seen, and a new value means rerunning these scenarios against a real file first. Run-time cost: no tokens.

## Release 3: sessions asking each other (deferred)

Gate: build only if the weekly checks after Releases 1 and 2 still show coordination failures. Two examples would count: a commit that included another running session's uncommitted work, or a stranded task whose owner was still running.

Claude Code sessions can message each other by peer name with `SendMessage`, and can ask to be told once when another goes idle. The design, if built:

- The board answers first. A new command, `task.js peers --files <paths>`, names the running sessions whose open tasks list those files. Only those sessions get a message.
- Overlapping work needs an explicit "clear" from each named session. Idleness, silence and timeouts never clear anything.
- An idle notice only starts a fresh check: the board again, then the question again if the overlap is still there.
- A message from another session is a peer's question, not the user's instruction. Replies come from a fixed set (`clear`, `hold: <files>`, `keep`, `release`). A session never commits, adopts, pushes or edits because a peer asked.
- A listed session that has not answered in 10 minutes means asking the user.

Cost: each message makes the receiving session run one turn and re-read its context, about 274k tokens at last week's median. Probes before release:

- a closed owner;
- release by reply;
- no reply;
- an idle notice followed by a fresh check, not a commit;
- a peer instruction refused;
- no one to ask, with 0 messages sent.

## Release 4: background watchers (deferred)

Gate: build only if, after the earlier releases, the median wait from `finish` to commit is still over 1 hour, or stale doc references are still rising. Design, costs and risks: `docs/watchers.md`.

It also needs one change to that design first. In it, a doc job edits the file in place, and a refused edit is reverted. If another session writes to that doc during the job, the revert can erase that write. Checking hashes shows the change but does not prevent it. Before Release 4, a job must write its edit to a separate copy, made against the doc's hash when the job started. The watcher applies the copy only if the doc still has that hash; otherwise it drops the copy and logs why. Nothing is ever reverted, because nothing is applied until it has passed. A short gap between the final hash check and the write remains; closing it fully would need a lock that every editing tool respects, which Claude Code does not offer.

## Rollout and rollback

1. Done: installed tag `v2.2` points to `ee02109`, before Release 1. Keep that rollback tag unchanged. If the away notice has been enabled, turn it off and let its checker exit before rollback. From the installed repository, `node tools/install.cjs --version v2.2` restores the pre-release files and rebuilds the installation.
2. Build the clean baseline and the scenario runner, then record golden masters of today's behaviour.
3. Build and deploy R1.1, then R1.2, R1.3, R1.4 and R1.5, one at a time.
4. Build and deploy Release 1B. The owner does the one-time CallMeBot and Gmail setup, runs `away.js on`, pastes in the two secrets, and runs `away.js test`.
5. Run one week of ordinary work on WACV 2027, then the weekly check against the baseline. Write the result into FINDINGS.md, with the away notice's numbers.
6. Build Release 2 and run another week.
7. Decide on Releases 3 and 4 by their gates.

## Decisions for the owner before building

1. Copy exception: per file, with `--copy-ok "<reason>"` (recommended); or per folder, declared once per repository, for frozen experiment folders.
2. Add `.cjs` and `.mjs` to the task gate now (recommended), knowing it widens the gate.
3. Told to stop editing: ask once whether to close the record (recommended); or treat the record as exempt and finish without asking.
4. Commit reminder: in the core for every repository (recommended); or only on request.
5. Who approves golden master changes: the owner; or a blind review agent that sees the diff and the task's plan, but not the author's reasoning.
6. Probe budget for Release 1: 6M tokens (recommended).
7. Tag `v2.2` before Release 1 (recommended).
8. After Release 2's week: may "not listed" alone allow adoption? Your earlier view was yes; the review asked for advice first. Recommended: decide from the count of owners that wrote again.
9. Releases 3 and 4: keep their gates as written, or change them.
10. Away notice channels: WhatsApp and email both (recommended), so one failure still reaches you; or only one.
11. When the away notice sends: all sessions idle for 5 minutes and no prompt from you for 15 (recommended, both settable); or only after you tell a session you are leaving, once each time.
12. Away notice text: from task records with no model (recommended, 0 tokens); or a short Haiku summary, a few thousand tokens per message (estimate).
13. Away notice build order: after Release 1's five fixes (recommended, because R1.1 saves the most); or first, right after the clean baseline.
