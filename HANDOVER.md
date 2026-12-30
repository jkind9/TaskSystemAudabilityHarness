# Handover · 30 December 2026

**Keep dev. The smaller build is repaired but not frozen. No overnight run is approved.** This page is for a lead who starts with no memory of the work. The [board](task_list/SESSION.md) is the live state. If it disagrees with this page, trust the board.

## Where things stand

- **The build under test is `239d162`.** It is merged into `candidate` at `363c7ed`, in `harness/`. The production code there matches `239d162`. Only its tests may be newer.
- **It passes its own tests on this PC.** 499 of 502 passed, none failed and three were skipped.
- **On GitHub, macOS and Ubuntu pass and Windows does not.** Two tests in `test_lean_nospawn.js` fail there. They lock a folder, but GitHub's Windows account can still read it. The tests are wrong, not the build.
- **The trial of the comparison is done.** All 15 sessions were valid. It used 17.68 million tokens. It names no winner. The [trial report](docs/harness-investigation/build/trial-run.md) has the table for each side.
- **The comparison is not ready to run overnight.** It counts and grades correctly, but sessions could not delete their own files or use Python's temporary folders.

**The freeze has a second blocker.** `239d162` fails the last check that `core-freeze` asks for. Its text to read is 3,620 tokens against 5,952 for old dev `c423e6b`. That is 61%, and the limit is 60%. It must lose at least 49 tokens. The limit in `rules.json` must not change. Any cut to the build makes a new commit, which needs its checks again. To see the failure, run this. It takes about 12 seconds and uses no model.

```powershell
node tools/redesign/gate/gate.cjs c423e6b 239d162 --final
```

## What was repaired

| Item | Result | Limit |
|---|---|---|
| [exclusive-claims](docs/harness-investigation/build/exclusive-claims.md) | A second session is refused a file that another has claimed: 6 of 6. Dev still allows 6 of 6. | See the known limits below. |
| [fix-validate](docs/harness-investigation/build/fix-validate.md) and [validate-settings](docs/harness-investigation/build/validate-settings.md) | The installation check passes on a clean install. It fails when Claude Code or Codex is not connected. | It reads files. It does not start either program. |
| [rules-meaning](docs/harness-investigation/build/rules-meaning.md) | All 75 of dev's rules were compared. Six of the seven that lost something are restored. | It compares texts, not how a model behaves. |
| [report-evidence](docs/harness-investigation/build/report-evidence.md) and [grader-file-probe](docs/harness-investigation/build/grader-file-probe.md) | Unknown wording is no longer marked wrong. A readable file is no longer called blocked. | Test tools only. |
| [workers-ready](docs/harness-investigation/build/workers-ready.md) | Test sessions could not open any private path tried. | A script may be able to read the short-lived sign-in token. The owner accepted this for the trial. |
| [billing-restart](docs/harness-investigation/build/billing-restart.md) | Two of the three tools stay stopped after a usage limit. | The blind reader does not. See the open questions. |

## Known limits of the build

- **Some shell commands can still change a claimed file.** Examples are `sed -i` and `cd src && echo 1 > a.js`. Dev has the same gap. Never give two workers the same file.
- Helpers that share one session id are not kept apart.
- A session can write its first code file without claiming it.
- A user's own hook in `.codex/hooks.json` is erased when the harness renews that file.
- After an upgrade from dev and an uninstall, some user files stay in the backup folder.
- File size past 800 lines warns and never blocks. Dev blocks. The owner chose this.

## First jobs, in order

1. **Get Windows passing.** The test fix is committed in `e848532` and changes no production code. Check whether it is pushed. If not, ask the owner to push. Then read the result on GitHub.
2. **Finish `ci-suite`** (task 261). Every system must pass on the pushed commit.
3. **Do `trim-messages`.** It fixes the 61% problem above.
4. **Do `record-check`.** In the trial, the audit script could not match most checks named in our records to a command that ran. Find out whether the records or the script are wrong. If it is the records, the build needs a repair before the freeze.
5. **Do `core-freeze`.** It waits for the four items above.
6. **Do `bench-repair`.** It repairs the faults the trial found. It can run beside items 3 and 4, because it changes only `tools/discern`.
7. **Do `clarity-measures`.** It finds fair ways to measure clear words, clear code and records that can be traced.
8. **Do `handover-test`.** It builds the test of interrupted work.
9. **Ask the owner about the overnight run.** Bring its size, decision rule and token cap.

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
2. The owner has opened `/usage` in a Claude terminal session **within the last 30 minutes**. The runner refuses to start without it.
3. The same command with `--dry` added exits 0 and does not say "Would refuse to start".

The trial's exact commands are in [fair-benchmark](docs/harness-investigation/build/fair-benchmark.md#the-trial). They have been run, so do not run them again. **There is no start command for the overnight run yet**, because its handover test is not built.

## The overnight run

It has three sides: no harness (called `stock`), dev `90e0bd3` and the frozen candidate. It uses Claude Haiku 5.5 and Sonnet 5.6 only.

The [design](docs/harness-investigation/build/fair-benchmark.md#the-overnight-run) is a first draft. About three quarters of its 226 million expected tokens go on answer scores. The lead is moving that weight to handover, interrupted work and records before asking for approval. The run will report seven things side by side: handover, traceability, clear English, clear code, correct work, time and tokens. There is no combined score. Its decision rule and its proposed cap of 240 million are not approved either.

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
| 23 December | "Warn at 800 lines. Do not block." This is the wording in the [plan of that day](https://github.com/jkind9/TaskSystemAudabilityHarness/blob/43efb85/docs/harness-investigation/redesign/plan.md#what-the-owner-decided). | File size only warns in the smaller build. |
| 23 December | No quote is saved in this repository. The lead's notes record it. | Do not spend large runs on whether answers are correct. Plain language, simple code, long-running work and records that can be audited matter most. |

## What is approved

- **Approved:** offline work on the board that uses no model, and commits to `candidate`.
- **Used up:** the trial. Its approval does not cover another run.
- **Not approved:** the overnight run and any other model run, installing the build, moving a board, and merging to `dev` or `main`.

## Questions for the owner

1. May the overnight run start? This needs a yes on its size, decision rule and token cap.
   Two small real tests may be wanted first: one interrupted pair for `handover-test`, and one session stopped by the clock and one by its token limit. Each needs a yes.
2. May the blind reader in `tools/redesign/gate/readers.cjs` be repaired? It forgets a stop after a restart. It sits in the frozen comparison folder, so nobody may change it without a yes. Do not start `gate-readers` before then.

Installing on dev, rehearsing a board move and merging to `main` come later. Each needs its own yes.

## Held until after the freeze

- The board note `claims-after-freeze` lists later ideas for claims.
- `codex-own-hooks` keeps a user's own Codex hooks.
- `uninstall-restore` puts every user file back. A release needs both.

The board shows the last two as ready. Leave them until `core-freeze` is done, because they change the build.

## Never do

- Start a model run without the owner's yes to that run.
- Install the smaller build, move a live board or merge to `dev` or `main` without the owner's yes.
- Edit the installed harness, a frozen build or `tools/redesign/gate/`.
- Open the eight reserved coding problems.
- Publish private material, or rewrite pushed commits. Reports cite their IDs.

Earlier failures and setup notes are in the [handover at 85412b6](https://github.com/jkind9/TaskSystemAudabilityHarness/blob/85412b6/HANDOVER.md).
