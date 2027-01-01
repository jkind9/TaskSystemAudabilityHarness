# Comparing harness builds and other set-ups on DISCERN

Use this benchmark for analysis accuracy and matched usage. The coding runner below tests separate problems. For conversational changes, model selection, long sessions, comprehension and auditability use the [evaluation plan](../../docs/evaluation.md). The [original comparison](../redesign/gate/README.md) retains its own decision rules.

[DISCERN](https://arxiv.org/html/2609.33357) is a published benchmark. It gives a worker real data and a prepared analysis that may hide a fault. Some tasks are clean, so raising a false alarm loses marks. Each answer scores 0 to 3. We use its tasks, prompts and graders unchanged.

This folder runs builds of our harness on the same tasks and compares them. It can also run no harness, or Superpowers, a public set of agent instructions.

## Commands

Run from the repository's top folder.

```sh
node tools/discern/run.cjs check                                  # no model: do tasks load, and are the answers out of reach?
node tools/discern/run.cjs check stock <build>...                 # no model: can a session use its own files and nothing else, and can the build claim and finish a queue item?
node tools/discern/run.cjs quick --old <build> --new <build>      # 9 tasks per build
node tools/discern/run.cjs long  --old <build> --new <build>      # 32 tasks per build, three times each
node tools/discern/run.cjs queue --client codex --arms stock,superpowers,<build>   # three tasks per session, in order
node tools/discern/run.cjs report <campaign>                      # print a finished comparison again
```

A build is a commit such as `167ecf8`, `stock` for no harness, or `superpowers`. Add `@low` for low reasoning effort. Superpowers and `@low` run on Codex only. Workers use Claude Haiku 5.5. Add `--model sonnet` for Claude Sonnet 5.6, or `--client codex` for GPT-6 Luna. `--model haiku` or `--model sonnet` also requires `--cap`. The model asked for and the models that answered are saved with every session. For the no-model checks write `check codex` instead. Report the two clients separately.

Add `--set overnight` to `long` for eight unseen tasks. They are a small side check: the [real-use comparison](../../docs/harness-investigation/build/real-use.md) replaces them for the main run, and only one of the eight is clean. [room.cjs](room.cjs) chose them and prints the earlier grades behind each. It keeps a task only if 20% to 80% of earlier runs solved it, so that a difference can show.

Add `--dry` to see the plan, its size and whether it could start, without starting it. Add `--width 2` to run fewer workers at once. Add `--first <set-up>` to run only that set-up's next session, alone. The same command without it runs the rest.

| | Quick | Long |
|---|---|---|
| Question | Did this change break something? | Is the new build better? |
| Tasks | 9: seven faulty, two clean | 32: 25 faulty, 7 clean, each run three times |
| Haiku, four at once | about 28 minutes, 27 million raw tokens | about 5 hours, 290 million |
| Luna, four at once | about 12 minutes, 5 million raw tokens | about 2 hours, 50 million |
| Can it name a winner? | No. It can only stop a build that looks worse. | Yes, by the rule below |

To compare more than two, use `long --arms stock,<old>,<new>`. The last name is judged against each of the others. `--cap 60` starts no new run once the campaign has used 60 million tokens.

The estimate printed at the start is too low for our builds. On 23 December a single Luna session used 0.20 million tokens for plain Luna, 0.48 for fixed dev and 0.37 for the candidate. Set the cap from those figures, or the second pass may not finish.

A Codex session stopped by the clock reports no tokens. Its pair is left out of the token figures, and the report says so.

If a run stops early, repeat the command with `--name <campaign>`. Finished runs are kept. A campaign stopped by a refused or unmetered session stays stopped.

**A Claude run checks the account first.** It reads the newest usage figures the client saved on this PC and refuses if they are over 30 minutes old, missing, or above 50% of the five-hour limit or 80% of the week. Open `/usage` in a Claude terminal session to refresh them. Each session's own log refreshes them too. During a run, nothing new starts above 85%, without a complete reading from the last hour, or when the sign-in would end too soon. Sonnet can have a weekly limit of its own, so a Sonnet run also needs a `/usage` reply from the last day. [allowance.cjs](allowance.cjs) holds the limits.

With `--arms`, the report ends with every session counted per set-up: score, full marks, tokens, time, turns, timeouts, refusals, refusals by `finish`, packages fetched, possible web lookups and any mention of the graders' answers. Packages are listed on their own, because a `pip install` looks nothing up. Read each listed lookup and mention before using that score. A dash means the log is too old to say, or the set-up has no `finish`.

**Minutes count only for sessions with equal company.** Sessions that share the PC can slow each other. The runner saves how many others ran beside each one. Minutes come only from sessions that had the full number, one less than `--width`, for at least 90% of their time. The report names the rest. These are mostly the last few of a campaign, and any started with `--first`. Put everything to be compared on time in one campaign. With `--width 1` every session runs alone and all of them count. Two campaigns at once are not seen by this, so use `--budget`, which refuses the second.

## Rule for long

It lives in [tasks.json](tasks.json) and was set before any two different builds were compared. The new build is better only if all five hold:

1. The share of tasks with full marks rises by at least 10 points.
2. The 95% interval for that rise is above zero.
3. Chance alone would split the changed tasks that unevenly at most 5% of the time (an exact sign test).
4. Clean tasks lose no more than 0.3 of a point out of 3 on average.
5. Tokens per task with full marks rise by no more than 10%.

The new build is worse if the whole interval is below zero and the sign test agrees. Anything else is inconclusive.

How sensitive it is, from 150 simulated comparisons per line, based on Luna's scores on 22 December:

| True gain in full marks | One pass finds it | Three passes find it |
|---:|---:|---:|
| none | 1% false "better" | 1% false "better" |
| 15 points | 17% | 41% |
| 20 points | not simulated | 65% |
| 25 points | 44% | 83% |

So "inconclusive" does not mean "no gain". Five passes find a 15-point gain 66% of the time.

Use Luna to decide and quick Haiku to check that the change does not break Claude. `--passes 1` gives a cheaper first look.

Quick says "stop" when full marks fall by 34 points or more, which is at least four of its nine tasks.

## Queue mode

One worker does three tasks in order, in one session. The nine quick tasks make three such queues. The first name in `--arms` is the baseline. Every set-up gets the same three steps per task, in the form it uses: a plain list, a Superpowers plan, or items on our board. No prompt mentions faults.

Queue mode reports; it does not name a winner. Two passes of three set-ups took 33 minutes, three workers at once, and 17.5 million raw tokens on Luna.

**Superpowers here is not quite the original.** Its instructions are unchanged, at commit `522986d`. Its five plan helpers are Bash scripts, and Git Bash cannot start inside the sandbox, so [superpowers.cjs](superpowers.cjs) repeats what they do. A test compares its output with theirs. Helper agents are off for every set-up, so Superpowers uses its single-session path.

The bars for calling the benchmark good enough are in [tasks.json](tasks.json) under `adequacy`. The [result](https://github.com/jkind9/TaskSystemAudabilityHarness/blob/91d8576af38f3e5b1d27366615bd92f93693c140/docs/harness-investigation/review-2026-12-21.md#other-set-ups) is in the review.

## Auditability

`node tools/discern/audit.cjs <campaign folder>` helps a person choose which records to read. **It is never a score.** It reads a queue, quick or long campaign without a model, and writes `audit.json` into that folder, so run it on a copy.

For each closed item it asks whether the recorded result file is the final one, whether the summary's numbers appear in it, and whether work scored below 2 was closed as adopted or measured. Set-ups without records show only wrong answers given without a warning.

It also lists every check a record names, with what the log can prove:

| Label | Meaning |
|---|---|
| run by finish | `finish` ran it and saved the result |
| ran after the last change | The log shows it worked after the answer and its own script last changed |
| ran before the last change | The last run it can see came too early |
| ran and failed | The last run it can see failed |
| not matched, look by hand | No command matches. The record may still be sound |
| cannot tell | The log does not settle it. This is not a fault in the record |

Most checks get "cannot tell": 462 of 531 in the saved campaigns. Read the log before relying on any label, "ran after" included. The [record check](../../docs/harness-investigation/build/record-check.md) lists where the script goes wrong. A second table names each record. It also counts checks that only show the file is valid JSON, or whose script already holds the answer.

## Plain English

`node tools/discern/reader.cjs private/discern/campaigns/<name>` shows each closing report to a fresh Luna that knows nothing else, and asks whether each analysis is usable and what its main number is. A script marks the replies against the saved results. "Not stated" earns nothing. The control marks the same replies against another queue's results. It also counts words, numbers and IDs. Eighteen reports read twice use 0.3 million tokens and under a minute.

`node tools/discern/reader-open.cjs private/discern/campaigns/<name> 2 0.5` asks open questions instead, reading each report twice and starting nothing new after 0.5 million tokens. The reader says what was learned, what could make it wrong and what to do next, and whether to build on it. A second Luna marks those answers against the saved results and against another queue's results, without knowing which is which. The table also counts weak results (below 2) that the reader would build on. The older questions repeat our report's own headings, so use the open ones to compare builds.

## Coding

[SlopCodeBench](https://github.com/SprocketLab/slop-code-bench) is a public benchmark where one program is changed in steps. We use the first two steps of each problem: four for practice, two that were used on 23 December and eight reserved for the comparison with dev. Each runs as two items in one session, with its prompts and grader unchanged. It takes the same `--model`, `--first` and `--dry` options.

```sh
node tools/discern/coding.cjs check <build>                                    # no model: does every problem lay out?
node tools/discern/coding.cjs run --name <name> --arms stock,<old>,<new>
node tools/discern/coding.cjs grade <name>
```

The report gives official checks passed, and how many of the first change's checks still pass after the second. It also gives tangled code, repeated lines, size and tokens for the program itself, without its tests. A program that hangs is stopped after 6 minutes and graded again on its own. If it hangs twice, it scores 0 of its checks. That needs another session's valid grade on the same problem, to show that the grader works. Without one it stays "not graded".

**The grader runs in WSL without Docker or admin rights.** Each graded program runs in a [bubblewrap](https://github.com/containers/bubblewrap) sandbox. It has no network and cannot see the Windows drives or your home folder. Packages a program asks for are downloaded before any of its code runs. Scores from the Docker grader used in November and December should not be compared with these.

To set it up, put [uv](https://github.com/astral-sh/uv/releases) 0.9.18 (`uv` and `uvx`) in `~/scbench/bin` in WSL. Clone the runner and [its problems](https://github.com/gabeorlanski/scb-problems) into `~/scbench/runner` and `~/scbench/catalog`, at the commits in [coding_grade.py](coding_grade.py). In the runner, with `UV_CACHE_DIR=~/scbench/uv-cache` and `UV_PYTHON_INSTALL_DIR=~/scbench/python`, run `~/scbench/bin/uv sync --managed-python --python 3.12`. Then, with the runner's Python:

```sh
coding_grade.py render <WSL path of private/discern/coding/inputs>   # write the prompts
coding_grade.py check                                                # must exit 0: four private paths and the network blocked, five controls as expected
coding_grade.py calibrate <out.json>                                 # three gradings each of good, older and broken practice programs
```

## Real jobs with helpers

`team.cjs` gives one lead a small project and a list, on four sides. It counts the lead's and every helper's tokens, sends the owner's change partway and keeps a copy after each change. The [design](../../docs/harness-investigation/build/real-use.md) says what decides. Always use `--dry` first. It also shows whether the whole first run fits under the cap. A real start needs the owner's yes.

```sh
node tools/discern/team.cjs run --jobs shop --arms stock,page,90e0bd3,e20cb62 --model haiku --cap 100 --budget first --name first-shop --dry
node tools/discern/team-check.cjs     # all four sides in containers, no model
node tools/discern/client-check.cjs   # the real client against a server on this PC, no model
```

**A program under test may use the processor for 60 seconds for each command**, in the live check and in the final marking. Waiting on a busy PC does not count, up to 5 minutes. A program that is stopped gave no answer. The report lists it as out of time and not as wrong, and a person settles it. A side whose first session ended before its cut is shown as "not cut".

**Projects can come from a private folder**, so that nobody can look them up before a run. Each has the form in [FORMAT.md](author/FORMAT.md) and lies beside copies of `shared.cjs` and `clock.cjs`. The campaign saves the folder, so marking, `resume` and the readers find it again. It also saves a SHA-256 of each project with those two files. If a project changes, every later step of that campaign refuses until the files are back as they were.

```sh
node tools/discern/team.cjs run --from private/real-use/jobs --jobs <a,b,...> --arms stock,page,90e0bd3,e20cb62 --some stock:<a,b> --model haiku --cap <n> --budget <name> --name <campaign> --dry
node tools/discern/verdict.cjs <campaign> --night 1                          # the written rule, once all is marked and settled
node tools/discern/verdict.cjs <first campaign> <second campaign> --night 2
```

**Plain Claude Code writes these projects**, in the container and without any of our rules. `author.cjs` starts it and proves each result. A name in `private/real-use/relay-subjects.json` is a relay project, whose work is spread over six days. It has the form in [RELAY.md](author/RELAY.md). See [how they are written and proved](../../docs/harness-investigation/build/relay-author.md).

```sh
node tools/discern/author.cjs relay <a,b,c> --campaign <name> --cap <n> --budget <name> --dry     # writing one is a model session
node tools/discern/author.cjs prove <a,b,c>                                                       # no model
node tools/discern/author.cjs repair <a> --from <folder of a session that got all six messages> --campaign <name> --cap <n> --budget <name> --dry
```

`--some` leaves a side out of the projects it does not name. `--ceiling` and `--expect` replace the sizes, in millions of tokens, for every project of the run. `verdict.cjs` counts the tokens of all projects together, and gives no verdict while a project is missing, a piece is open or a token count is incomplete. A session that was stopped without a total from its client counts by its saved files, and the verdict says that this is an estimate.

`readers/` reads the saved folders afterwards, for clear English, clear code and tracing. A fourth reader settles pieces that a script cannot mark. Every reader is plain Claude Code with no harness. None of the first three decides the result. See the [report](../../docs/harness-investigation/build/clarity-measures.md).

## How a run works

- Each worker gets a new project and a new home folder. It can read only its own run's folder and the tools.
- Claude runs in its own Windows container. Every launch first tests that the answer file is blocked. Codex uses its own sandbox with a list of allowed folders. Run `check codex` before a campaign, because its launches do not repeat that test.
- Two repairs let a Claude session use its own files. [container.cjs](container.cjs) adds both to every set-up, and neither opens a folder. Windows PowerShell's `Remove-Item`, `Move-Item` and `Rename-Item` first read the attributes of `C:\`, which a container may not. [Items.cs](container/Items.cs) derives three commands from the Windows ones that skip that step, and a test compares them line by line. `cmd /c del` and `cmd /c dir` are still refused, on every side. Python makes its temporary folders for their owner only, which shuts the container out, so a `sitecustomize.py` in the shared Python lets them take their parent's permissions. It does nothing outside a container. A package that `pip` must build from source still fails, because `pip` puts its own file of that name first.
- Scripts in a Claude session can reach the internet, because they share the client's container. They could look up a public benchmark's answers, so the report marks any command that names a web address or a folder outside the run. It cannot see an address hidden inside a script. Codex turns the network off for scripts. The `check` command tests a container started offline, so its "blocked" does not describe a Claude session.
- A harness build gets the task as an item on a queue, so claiming and finishing are tested too. `stock` gets the same task without a queue.
- Sign-in uses this PC's subscriptions. Claude gets a short-lived access token in memory, without the refresh token. The `node`, `pwsh`, `git` and `rg` wrappers remove it. A program started directly may inherit it, and a script may be able to read it from the client's memory. See [the isolation check](../../docs/harness-investigation/build/workers-ready.md). Codex reads the benchmark's own profile, whose settings are left alone: each build's instructions and hooks go in the project instead.
- A run stops after 15 minutes. Whatever answer it saved by then is graded. Claude is asked to stop, so that it still reports its tokens, and is killed 20 seconds later if it has not. Whatever it did not report is charged at the high end and the session is marked partly estimated. Token ratios are shown without and with such sessions. This has only been tested with simulated sessions.
- A Claude session is stopped in the same way before it passes 3 million tokens per analysis, or 6 million per coding problem. With `--model`, a session starts only if the cap still has room for that amount plus 0.25 million for an overshoot. Add `--budget <name>` to several campaigns to share one cap. Only one of them can run at a time. The report names any session that could not start, and leaves its task out of the paired figures on every side.
- Helper agents are off in Claude sessions for every set-up. Trying one counts as a refused tool call.
- If the service refuses a run, for example at a usage limit, its pair is left out and the campaign stops.
- Both builds run each task side by side and take turns going first.
- No worker starts while less than 3.5 GB of memory is free.

## Setting up

```sh
uv python install 3.11
# Copy that Python to C:\tmp\h6\discern\python and delete its Lib\EXTERNALLY-MANAGED file. Then:
uv pip install --python C:/tmp/h6/discern/python/python.exe numpy pandas scipy statsmodels scikit-learn openpyxl pydeseq2 gseapy==1.3.2 scanpy==1.11.5 leidenalg igraph
# For Superpowers: clone https://github.com/obra/superpowers into private/discern/setups/obra and check out 522986d.
# Copy claude.exe 2.1.332 to C:\tmp\h6\bin. It is in the npm package @anthropic-ai/claude-code-win32-x64 and its hash is checked at each start. Copy any rg.exe to C:\tmp\h6\discern\rg.
C:/tmp/h6/discern/python/python.exe -X utf8 tools/discern/prepare.py private/discern practice
C:/tmp/h6/discern/python/python.exe -X utf8 tools/discern/grade.py private/discern --published
```

The last command regrades the authors' own answers. Expect 276 of 280 scores to match. Three of the others need a table the authors did not publish.

Downloads, logs and reports stay in `private/discern/`, which Git ignores. Worker folders of a campaign stay in `C:\tmp\h6\work` until you delete them. Their names say nothing, because a session can list them. Folders of the checks, and of campaigns before 31 December 2026, are in `C:\tmp\h6\discern`. `check <build>` deletes its own if everything passed.

## What it covers

Practice subjects are calorimetry, nuclear decay, genetic association and RNA sequencing. CRISPR, enhancer activity and single-cell tasks are held back, so do not look at them while changing the harness.

`queue --set nextFinal` runs nine enhancer and single-cell tasks, picked by [pick.cjs](pick.cjs) with a fixed seed on 23 December. Once run, they are no longer unseen. The CRISPR tasks need resource files the runner does not supply yet, and stay sealed. To index the held-back tasks, run `prepare.py private/discern practice held-back` and send its output to a file: it prints what each task hides.

Left out: histone (21 GB of inputs), protein stability (2.5 GB of model files), the gene-variant tasks (their reader does not run on Windows and one data source is non-commercial), and one association family that needs extra software.

It does not test queues longer than three items, plans that change part-way, owner holds, two workers sharing a board, how good the records are, or how clearly results are written.

The RNA-sequencing prompts promise the package `gseapy`. It was missing until after the runs of 22 December, so gene-set scores from that day should not be compared with later ones.
