# Handover · 1 January 2027

**Keep dev. The smaller build is frozen at `e20cb62` but not installed anywhere. The overnight comparison has not started, because the practice projects are too easy to tell the sides apart. The owner has to choose the next kind of test.** This page is for a lead who starts with no memory of the work. The [board](task_list/SESSION.md) is the live state. If it disagrees with this page, trust the board.

## Where things stand

- **The frozen build is `e20cb62`** ([report](docs/harness-investigation/build/core-freeze.md)). It is merged into `candidate` at `a851484`, in `harness/`. The files there match it exactly. Any change to that folder needs a new freeze and the owner's yes.
- **Every check passed.** The suite gave 543 passed, 0 failed and 3 skipped. The text to read is 3,530 tokens, and the limit is 3,571. Of dev's 21 later commits, 14 are covered and 7 are missing in whole or in part.
- **GitHub passed on Windows, macOS and Ubuntu** at `916ef26`, which holds the same `harness/` folder.
- **The main comparison has a new design.** It tests how the owner really uses the harness: one lead with helpers, a lead that is cut off, and a small fix. The [design](docs/harness-investigation/build/real-use.md) compares four sides. The main question is whether our harness beats one page of good advice.
- **The first small run is done** ([report](docs/harness-investigation/build/first-run.md)). All 15 sessions are valid. The jobs are too easy and too small to need helpers, and stock was never cut off. So the test was repaired and bigger projects were written.
- **The trials on the bigger projects are done** ([report](docs/harness-investigation/build/bigger-jobs.md)). All 16 sessions got every piece right, on all four sides. Over four jobs the candidate used 1.37 times the tokens of the page, and dev 1.44 to 1.61 times. Four jobs name no winner. Plain Claude alone gets over 90% right in every valid test, also when its chat is shortened again and again.

## What was repaired

| Item | Result | Limit |
|---|---|---|
| [exclusive-claims](docs/harness-investigation/build/exclusive-claims.md) | A second session is refused a file that another has claimed: 6 of 6. Dev still allows 6 of 6. | See the known limits below. |
| [fix-validate](docs/harness-investigation/build/fix-validate.md) and [validate-settings](docs/harness-investigation/build/validate-settings.md) | The installation check passes on a clean install. It fails when Claude Code or Codex is not connected. | It reads files. It does not start either program. |
| [rules-meaning](docs/harness-investigation/build/rules-meaning.md) | All 75 of dev's rules were compared. Six of the seven that lost something are restored. | It compares texts, not how a model behaves. |
| [trim-messages](docs/harness-investigation/build/trim-messages.md) and [record-check](docs/harness-investigation/build/record-check.md) | The build passes the reading limit. `finish` lists the board files to commit for a queue item. It can run the check itself and stays open if that fails. | Rare known limits are in the reports. |
| [bench-repair](docs/harness-investigation/build/bench-repair.md) | Test sessions can delete their own files. No way out of the container was found in over 4,000 attempts per side. | The first run found two more faults in the container. Both are repaired. |
| [report-evidence](docs/harness-investigation/build/report-evidence.md) and [grader-file-probe](docs/harness-investigation/build/grader-file-probe.md) | Unknown wording is no longer marked wrong. A readable file is no longer called blocked. | Test tools only. |
| [workers-ready](docs/harness-investigation/build/workers-ready.md) | Test sessions could not open any private path tried. | A script may be able to read the short-lived sign-in token. The owner accepted this for the trial. |
| [billing-restart](docs/harness-investigation/build/billing-restart.md) | Two of the three tools stay stopped after a usage limit. | The blind reader does not. See the open questions. |

## Known limits of the build

- **Some shell commands can still change a claimed file.** Examples are `sed -i` and `cd src && echo 1 > a.js`. Dev has the same gap. Never give two workers the same file.
- Helpers that share one session id are not kept apart.
- A session can write its first code file without claiming it.
- **After an ordinary task, it does not say that work is uncommitted.** Dev does. Checked in a scratch project on 31 December.
- It cannot close a task that copies production code on purpose. Dev has `--copy-ok` for that.
- A user's own hook in `.codex/hooks.json` is erased when the harness renews that file.
- After an upgrade from dev and an uninstall, some user files stay in the backup folder.
- File size past 800 lines warns and never blocks. Dev blocks. The owner chose this.

## First jobs, in order

1. **The owner chooses the next kind of test** (`relay-test`). The three ways are under [Questions for the owner](#questions-for-the-owner).
2. **Repair the readers** (`reader-faults`). This uses no model.
3. **Build that test and try it on plain Claude alone.** It must get 40 to 85% of the pieces right. Otherwise the sides cannot differ.
4. **Run the comparison** (`overnight-benchmark`), with its size and cap on the board first. At today's job sizes one night would cost about 190 million tokens before readers.
5. **Read the results blind and apply the rule** (`core-decision`).

**What is ready:** the runner for one lead with helpers and for a cut, the counting of every helper's tokens, the script that applies the rule, and the tool that lets plain Claude write, solve and repair projects. The freeze is done.

**What blocks the old path:** `bigger-jobs` ended inconclusive, so `second-run` and `overnight-benchmark` stay blocked. Do not remove those waits.

**What the first run taught about running.** Run dev alone first and read its log before paying for the rest. Never run a container check beside another container job, because each sees the other's permissions as a fault. Plain Claude judges. The lead never settles a mark.

**Before the overnight run,** hide the folder names that suggest a test, such as `judges` and `trial-haiku`. Write new projects and do not push them until the run is over. Read each hidden test against the project's documents: one campsite test contradicts them.

## Start here

Run these from the top folder of the `candidate` checkout. They only read.

```powershell
$task = "$HOME/.claude/task-system/task.js"
git status --short --branch
git log --oneline -5
node $task queue status --full
node $task queue
```

- **Same session after a compact.** You still hold your claims. Check for running workers, then go on.
- **New session.** Ask the owner whether the earlier session has ended. If it has, run `node $task adopt <id>` for each of its open tasks. Then run `node $task queue lane --mode unattended` for unattended work.
- **Next item.** Run `node $task next <id> --brief`. The worker claims it with `node $task begin --from <id> --files <paths>`.

**Pushing.** The GitHub sign-in on this PC has run out. The owner pushes from a normal terminal with `git push origin candidate`. Commit locally and carry on. Do not wait.

**Before any run that uses a model:**

1. The owner has approved that run and its cap.
2. The usage reading is at most 30 minutes old. The runner refuses to start without it. The lead may refresh it with the client's own command: `claude -p "/usage"`, from PowerShell. From Git Bash, put `MSYS_NO_PATHCONV=1` in front, or it goes to a model as a question.
3. The same command with `--dry` added exits 0 and does not say "Would refuse to start".

The trial's exact commands are in [fair-benchmark](docs/harness-investigation/build/fair-benchmark.md#the-trial). They have been run, so do not run them again. **There is no start command for the overnight run yet**, because no suitable projects exist.

## The overnight run

The [design](docs/harness-investigation/build/real-use.md) replaces the earlier draft in fair-benchmark. It has four sides: Claude Code as it comes, the same with [one page of plain advice](docs/harness-investigation/build/real-use-instructions.md), dev `90e0bd3` and the frozen candidate. That page is frozen by its SHA-256. Do not change it.

Finished work, serious faults and tokens decide. Handover, tracing, clear English, clear code and time are shown beside them. There is no combined score. The rule can say "stop using the harness", but only if dev and the candidate each fail against the page.

`practice-again` and `second-look-2` are the older comparison with dev. They will be replaced once the owner agrees the new rule. Until then `core-decision` keeps the rule written on the board.

## What the owner decided

The quotes from 30 December are in [STEERS](task_list/queue/STEERS). The [standing rules](task_list/queue/RULES.md) now say the same.

| Date | The owner's words | Standing rule now |
|---|---|---|
| 30 December, 17:03 | "going forward, lets only test with sonnet or haiku, no openai if possible" | Tests use Haiku 5.5 or Sonnet 5.6. This replaces "Haiku or GPT-6 Luna". |
| 30 December, 17:03 | "lets make sure we have a fair benchmark, and lets do a test run of the benchmark (30 minutes or so) of stock, dev and candidate" | The comparison has a side with no harness. A trial came first. |
| 30 December, 15:32 | "yes it is, absolutely encouraged too for research" | Test sessions may use the internet. |
| 30 December, 18:31 | "lovely, update all docs, look forward to seeing the test results" | The lead read this as a yes to the trial, at up to 35 million tokens, and to the token risk. It does not cover the overnight run. |
| 30 December, 19:21 | "if you get stuck pushing dont wory about it jus tpush locally and continue" | If a push fails, commit locally and carry on. |
| 30 December, 19:27 | "okay we also need to consider english clarity, code clarity, time spent, auditability and traceability etc" | The overnight run reports seven things side by side, with no combined score. |
| 30 December, evening | "we need to benchmark how we actually want to use it, and what the alternative is instead such as just instructions for stock - vs the skill" | The real use comes first. One side gets plain instructions and no harness. The multi-agent test left the parked list. |
| 31 December, morning | "usage is fine, yes, run all test and trials" | The lead read this as a yes to the first run, its cap and the token risk. It does not cover the overnight run, whose size was not yet known. |
| 31 December, late evening | "do what ever you need to do to prove a valid overnight test. Set the queue an dorchestrate automatically overnight" | Plain Claude may write the projects. The second small run was approved within the first cap. The overnight run was approved only once the test is valid, and it is not. |
| 1 January | Small local models could be used if difficulty cannot be shown with the current ones. | An idea. Nothing may be installed without a yes. `local-router` is parked. |
| 23 December | "Warn at 800 lines. Do not block." This is the wording in the [plan of that day](https://github.com/jkind9/TaskSystemAudabilityHarness/blob/43efb85/docs/harness-investigation/redesign/plan.md#what-the-owner-decided). | File size only warns in the smaller build. |
| 23 December | No quote is saved in this repository. The lead's notes record it. | Do not spend large runs on whether answers are correct. Plain language, simple code, long-running work and records that can be audited matter most. |

## What is approved

- **Approved:** offline work on the board that uses no model, and commits to `candidate`.
- **Used up:** the trial, the first run and the trials on the bigger projects. Together the last two were charged 98.7 of their 100 million tokens. Writing and solving projects was charged 174.7 of 200 million, and about 50 of that is a safe upper bound for two sessions that the client ended by itself.
- **Not approved:** the overnight run and any other model run, installing the build, moving a board, and merging to `dev` or `main`.

## Questions for the owner

1. May `practice-again` and `second-look-2` be dropped? The new comparison replaces them. `core-decision` would then take the rule in the new design.
2. **Which test comes next?**
   - **Long work in many sessions. The lead recommends this.** One project passes through about six fresh sessions, with vague requests and decisions that change. It is closest to the real use, and it is where records should help. The runner must be extended, and it needs a new cap.
   - **Accept equal quality, and judge on cost and records.** In the trials the page left written proof at a lower price than either build. This changes the rule.
   - **A small local model as the lead.** It makes more mistakes but is further from the real use. Something would have to be installed.
3. May the blind reader in `tools/redesign/gate/readers.cjs` be repaired? It forgets a stop after a restart. It sits in the frozen comparison folder, so nobody may change it without a yes. Do not start `gate-readers` before then.
4. Should the smaller build remind you of uncommitted work, and let you allow a copy on purpose, as dev does? The lead would add both before the overnight run. It means a new freeze and another pass on GitHub. Until there is a yes, the freeze stays as it is.

Installing on dev, rehearsing a board move and merging to `main` come later. Each needs its own yes.

## Held until after the freeze

- The board note `claims-after-freeze` lists later ideas for claims.
- `codex-own-hooks` keeps a user's own Codex hooks.
- `uninstall-restore` puts every user file back. A release needs both.
- `shell-writes` closes the gap where a shell command changes a claimed file. It uses ideas from Torashin's fork. Do not merge that fork.

These change the build, so they wait for `core-freeze`.

## Never do

- Start a model run without the owner's yes to that run.
- Install the smaller build, move a live board or merge to `dev` or `main` without the owner's yes.
- Edit the installed harness, a frozen build or `tools/redesign/gate/`.
- Open the eight reserved coding problems.
- Publish private material, or rewrite pushed commits. Reports cite their IDs.

Earlier failures and setup notes are in the [handover at 85412b6](https://github.com/jkind9/TaskSystemAudabilityHarness/blob/85412b6/HANDOVER.md).
