# Practice still needs a provider limit

**Hold both practice runs.** The controller stopped the simulated failures. Neither live worker proves a maximum raw token charge. An elapsed time limit and a USD budget cannot supply it. No benchmark model ran.

[Task 234](../../../task_list/queue/practice-meter.md) follows the [offline diagnosis](meter-preflight.md). I started from candidate `21b276d3f33fefa393fe5541d5c1ea1942570e46`. The [coding](../../../task_list/queue/practice-again.md) and [quick](../../../task_list/queue/second-look-2.md) plans compare `c423e6bfdc340fa17f584050b0f4f4b2425f33fe` and `2f06f5cd0857e5f37552b48ea1f1263aea61d006`. The tests use public task names, simulated charges and disposable folders. I did not open private inputs or change either build.

## What changed

Before the repair, four simultaneous jobs of three tokens took the total from 9 to 21 against a cap of 10. A missing count produced NaN. A partial receipt, a nonzero exit and a missing USD total each let a second job run. One simulated lane started after another had reported quota while it was waiting for memory.

The [coding](../../../tools/discern/coding.cjs) and [analysis](../../../tools/discern/run.cjs) commands now share [dispatch](../../../tools/discern/meter.cjs). The practice names and equivalent build pair trigger the limits, including under a different name. Coding checks for either practice problem on that pair. Coding allows up to 25 million raw tokens. Quick allows up to 35 million. Both require a positive cap and an enforced maximum from the worker. No command line option can supply that maximum. Neither live worker supplies it. Ordinary quick comparisons with other builds remain available. The [historical analysis rule](../../../tools/redesign/gate/README.md) still lets sessions already running finish after completed spend reaches 230 million. The scoring and grading retry rules are unchanged.

The [pool](../../../tools/discern/plan.cjs) reserves the full maximum before each bounded launch. After waiting for 3.5 GiB of free memory it checks the stop and available balance again. An invalid attempt stops new work. Other active jobs can finish and their costs count. The worker checks [Claude's final usage](../../../tools/discern/worker.cjs) and [Codex turn completion](../../../tools/discern/codex.cjs). An observed helper without proof of cost coverage makes the total incomplete.

A campaign lock excludes a second controller for that folder. The plan records the cap. A changed allowance or an older plan missing the requested cap stops resume. Each launch creates a folder and records the row in `starts.jsonl` before work starts. The host saves `charge.json` before copying output. It counts that charge once alongside the matching `run.json`. A missing attempt, an inconsistent charge or incomplete usage holds further work. An authorised retry moves the whole invalid attempt under `attempts/<row>/<number>`. Valid low scores stay in place. A crash can leave a lock. Reconcile any live workers and all receipts before clearing a stale lock. Never start another campaign to get around the hold.

Independent reviewer `/root/guard_review` on `gpt-6.3-astra` at high effort found two faults in the first repair. Windows could resolve an uppercase or relative path to a practice input. A lost charge let an edited receipt reduce the total. Four new regression tests failed on that version. Coding now accepts only lowercase problem IDs without paths. New attempts require both records before another dispatch and on resume. Only the original receipts of an older uncapped plan can stand alone. The local checks assume trusted campaign files. They cannot recover charges lost before this change or detect coordinated edits of all copies.

## Offline checks

On Windows with Node 22.21.0, run from the repository root.

```powershell
node --test --test-reporter=spec tools/discern/tests/meter.test.cjs
git diff --check -- tools/discern
```

Both commands exited 0. The [24 tests](../../../tools/discern/tests/meter.test.cjs) passed in three consecutive runs. They cover both runners and a fake worker with a three-token maximum. With one token left, one and four lanes both started zero jobs. Two one-token refusals followed by two three-token successes cost eight on the first completed pass and eight again on resume. A failed copy kept its three-token charge. A pending lane stayed idle after quota. Missing provider limits stopped both real entry paths before worker setup. The four existing cap, refusal and token tests also passed.

After the corrections, independent reviewer `/root/meter_diff` on `gpt-6.2-sol` at high effort passed six targeted regression checks. The task record gives the full offline check with `node --test --test-reporter=spec "tools/discern/tests/*.test.cjs"`. The optional Superpowers comparison needs a local checkout absent here. The coding complexity test uses the built-in approximation when the pinned Python is unavailable.

The lead assigned this work to `/root/guard` on `gpt-6.3-astra` at high effort. Project usage is unknown. The [setup gaps](meter-preflight.md) remain. A future worker needs evidence that it enforces an all-participant maximum and has a sufficient current provider allowance. Verify that evidence and repeat the rehearsal before authorising a launch.
