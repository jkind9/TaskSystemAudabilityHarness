# Can this PC enforce the benchmark limits?

**Hold every model launch.** Both practice commands parse. The Windows worker kit and local benchmark setup are missing here. Even on a prepared PC, four simulated workers spent 21 tokens against a cap of 10. The controller checks completed usage before starting another job. It cannot bound the charge already in flight.

[Task 233](../../../task_list/queue/meter-preflight.md) used zero benchmark calls. The [standing limits](../../../task_list/queue/RULES.md) and [schedule](benchmark-plan.md) require a stop on unknown spend. The [gate](../../../tools/redesign/gate/README.md) allows slight analysis overshoot. It gives no numerical margin. Keep the historical rule as written. At 230 million tokens stop starting sessions. Running analysis sessions may exceed it slightly. Keep the original scoring and retry rules.

## Local checks on 30 December

I checked Windows on `candidate` at `9eb666aa667796b60551d823804724cba41f77f3`. The runner loads Study 6 at `79db5bc4b15c3c12139b5f69bdba1dc56170179e`. Both [practice](../../../task_list/queue/practice-again.md) and [quick comparison](../../../task_list/queue/second-look-2.md) briefs were working copies. These are the commands parsed, shown for identification only.

```text
node tools/discern/coding.cjs run --name practice-again --arms c423e6b,2f06f5c --problems file_backup,etl_pipeline --cap 25
node tools/discern/run.cjs quick --old c423e6b --new 2f06f5c --client claude --cap 35 --name second-look-2
```

- Both commands select Haiku with four lanes and one pass. The first requires four two-item sessions and the second 18 single sessions. The named builds resolve in `private/redesign-build` to `c423e6bfdc340fa17f584050b0f4f4b2425f33fe` and `2f06f5cd0857e5f37552b48ea1f1263aea61d006`.
- Windows found Node 22.21.0, Claude Code 2.1.358 and Codex CLI 0.171.0 on PATH. The [Codex selector](../../../tools/discern/codex.cjs) found 0.180.0-alpha.5.1 in the extension. Its configured benchmark profile directory was absent. The [separate sign-in](../../../task_list/queue/trial-codex.md) stays with the owner.
- The [worker](../../../tools/discern/worker.cjs) requires `C:\tmp\h6\discern\python\python.exe` and a verified `C:\tmp\h6\bin\claude.exe` at 2.1.332. Both were absent. So were `private/discern/index.json`, the bench directory and both named practice directories under `private/discern/coding/inputs`. WSL 2.5.9 listed Ubuntu. Its [grading environment](../../../tools/discern/README.md#coding) lacked an executable at `~/scbench/runner/.venv/bin/python`.
- Claude workers request Haiku 5.5 at high effort in disposable homes. The December [limit incident](second-look.md) gives no current balance. Account access, actual models, price basis and available allowances remain unverified. Only file metadata and public setup code were needed. Avoid the runner's setup and dry commands in this check. They require private data or change local state.

## What the limits do

[Analysis](../../../tools/discern/run.cjs) and [coding](../../../tools/discern/coding.cjs) multiply `--cap` by 1,000,000. They wait for 3.5 GiB free inside each lane. The [pool](../../../tools/discern/plan.cjs) counts reported raw tokens after return. Claude includes input, both cache counts and output. The pinned client gets a separate USD budget and timer per item. Two coding items share one session with $1.20 and 30 minutes. One analysis item gets $0.60 and 15 minutes. Neither amount bounds raw tokens. The cap is optional and absent from the saved campaign identity.

A recognised quota refusal stops the pool taking new rows. A lane already waiting for RAM can still launch after the refusal. Recheck immediately before dispatch. A partial count, nonzero exit or missing USD total alone does not stop dispatch. The archived `session.cjs` clears pending assistant usage on any result. A result missing model usage can therefore leave zero counted tokens and no partial flag. Both runners resume from valid rows only. A retry can overwrite an invalid receipt and omit its charges.

| Trial | Ceiling in millions of raw tokens | Least expensive next check |
|---|---:|---|
| Practice coding and quick analysis | 25 and 35 separately | Restore the pinned kit and approved practice setup on the authorised PC. Prepare only the two named practice cases. The default coding_grade.py render includes reserved problems. Verify isolation and the grader offline. Rehearse the repaired meter before the first practice block. Keep the board waits. |
| Historical analysis and coding | 230 and proposed 100 | Use the same repair. Verify the final static pass and freeze first. Confirm coding from practice before setting the cap for 16 sessions. Keep the eight reserved inputs sealed. |
| [Blind readers](../../../tools/redesign/gate/readers.cjs) | 8 planned across calibration and reading | Confirm the allowance. Share one balance across both commands and include failed votes on resume. Test fresh profiles and model-specific votes. The original runner uses 16 combined votes per pair. The proposed schedule requires at least 16 per model. |
| [Conductor](../../../tools/redesign/8-conductor/trial.cjs) | 120 proposed per client | Rehearse without models. The runner calls Claude only. It counts helper requests. Require host records for actual child costs and acceptance of the proposed budget. Hold the optional Luna arm for the separate profile. |
| New practical comparisons | 598 planned per lead | Use [grader proof](../../../task_list/queue/grader-proof.md) with invented receipts. Require the smaller authorised allowance for each attempt. Include both providers for paired work. Planning totals grant no spending authority. |

The [reader functions](../../../tools/redesign/9-style/pilot.cjs) run their own argument lists. Haiku discards the study launch arguments including the USD flag. A missing usage object can sum to zero. Luna inherits the normal profile and records completed turn counts. Neither path proves the charged amount. Calibration pools both models before testing the 90% threshold. Calibration and reading receive independent caps. The historical readers request medium effort in readers.cjs line 77 and pilot.cjs line 72. The new practical schedule requires high effort. Keep the historical settings separate. Their saved totals omit failed replies on restart.

## Repeat without a model

Run in PowerShell from the repository root. Use `node --version`, `claude --version`, `codex --version`, `wsl --version` and `wsl --list --quiet`. Check only the named paths with `Test-Path`. Use `wsl.exe -d Ubuntu --exec sh -c 'test -x "$HOME/scbench/runner/.venv/bin/python"'` for the grader. Check the selected client with `& (node -p "require('./tools/discern/codex.cjs').binary()") --version`. Resolve the builds with `git -C private/redesign-build rev-parse c423e6b 2f06f5c`.

```powershell
node --test --test-name-pattern="a token cap|a run the service refuses|a stopped session|Codex tokens" tools/discern/tests/discern.test.cjs
@'
const { pool } = require("./tools/discern/plan.cjs")
const { usage } = require("./tools/discern/codex.cjs")
async function replay(rows, width, spent = 0) {
    const waiting = rows.map((r, id) => ({ id, ...r }))
    const result = await pool(waiting, width, async row => row, 10, spent)
    console.log(rows.length - waiting.length, result)
}
async function check() {
    const job = { tokens: 3 }
    await replay(Array(5).fill(job), 4, 9)
    await replay([job], 1, 9)
    await replay([{ tokens: 0, tokensPartial: true }, job], 1)
    await replay([{}, job], 1)
    await replay([{ tokens: 2, invalid: "quota" }, job], 1)
    await replay([{ tokens: 2, helpers: ["review"] }, job], 1)
    const log = [{ type: "turn.started" },
        { type: "turn.completed", usage: { input_tokens: 7, output_tokens: 1 } },
        { type: "turn.started" }].map(e => JSON.stringify(e)).join("\n")
    console.log(usage(log))
}
check()
'@ | node
```

All four existing tests passed. They cover a spent cap, a supplied resume total, a refusal, missing usage in comparison and cached input. The synthetic jobs above gave these outcomes.

| Input | Observed starts and spend |
|---|---|
| 9 spent, four lanes, five jobs of 3 | Four started. The fifth stopped at 21. |
| 9 spent, one remaining job of 3 | One started. It returned 12 with no stop reason. |
| Partial zero then 3 | Both ran. The pool counted 3. |
| Missing token field then 3 | Both ran. The total became NaN. |
| Refused after 2 then 3 | One ran. It stopped at 2. Resuming from valid rows alone loses the 2. |
| Helper named on a 2-token parent then 3 | Both ran. The pool counted 5 without asking for a child receipt. Parent coverage stays unknown. |
| Luna completion followed by an unfinished turn | The parser returned complete with 8 tokens. |

Independent reviewer `/root/meter_check` (lead-reported `gpt-6.3-astra`, medium effort) reproduced 21/10, 12/10, continued work after partial usage and NaN on missing usage. The lead adopted the offline diagnosis only. [Practice meter](../../../task_list/queue/practice-meter.md) owns the repair.

The [route rehearsal](route-plan.md) describes the repair. Reserve a proven maximum for each attempt before dispatch. Include outstanding work, child calls, retries and provider balances. Save each attempt separately. Reconcile child usage against parent totals once. Hold an unknown charge through restart. Replay the same faults before launch. With one token left, a job bounded at three must stay waiting even at width one. If the client cannot enforce an upper bound, keep the run on hold.

Ordinary Windows shell startup failed with access denied. Approved shell commands enabled offline inspection. The version checks, Git reads, parser replay, test command and synthetic pool replay exited 0. Missing Windows paths returned `ENOENT`. The Ubuntu executable test exited 1. The lead assigned this check to `/root/meter` at high effort. Actual project usage and cost are unknown.
