# Practice stops new starts at the recorded cap

**Restore the original practice rule. Keep both live runs on hold.** The two practice commands can now start a simulated worker without a per-job maximum. Once reported spend reaches the selected cap, no more jobs start. Jobs already running can take the final total above that number. This change grants no extra allowance or permission to launch.

[Task 240](../../../task_list/queue/practice-compat.md) corrects one condition in [task 234](practice-meter.md). The [coding](../../../task_list/queue/practice-again.md) and [quick](../../../task_list/queue/second-look-2.md) briefs set 25 and 35 million raw tokens respectively. The [README](../../../tools/discern/README.md#commands) describes when to stop starting work. At `b816980c480b15da82a0f635cc161227c6c0186d`, both commands passed completed spend to the same pool. My change in `f1385bf2fcc5abab1729fb02c081d978b9db1acb` also required a provider-enforced maximum. Independent reviewer `/root/launch_review` identified the conflict. Neither live worker supplies that maximum.

The [controller](../../../tools/discern/meter.cjs) warns before dispatch and reports recorded spend and any excess after active jobs return. A worker with an enforced maximum still reserves it before starting. A malformed maximum stops dispatch. Missing costs and quota still stop work. The original [analysis gate](../../../tools/redesign/gate/README.md) and its 230 million limit are unchanged.

## Rehearsal

I started from candidate `42b97d5d1685a9a6c7cc39ac28759be9b9da9b8a`. Six new checks failed before the change. Run these commands from the repository root.

```powershell
node --test --test-reporter=spec tools/discern/tests/meter.test.cjs
git diff --check -- tools/discern/meter.cjs tools/discern/tests/meter.test.cjs
```

Both commands exited 0. The [30 checks](../../../tools/discern/tests/meter.test.cjs) passed on three consecutive runs. A fake worker charging three tokens per job completed four coding jobs and 18 quick jobs with the documented caps. In renamed campaigns with two lanes and a three-token cutoff, both runners recorded six tokens and reported three above the cutoff. No third job started. Resume still counted six tokens. With a known maximum of three and only one token left, neither one nor four lanes started a job.

Independent reviewer `/root/cap_check` on `gpt-6.2-sol` at medium effort confirmed all 30 checks. For the two original pilot commands, this decision supersedes task 234’s assumption that a provider must enforce a per-job maximum. All existing launch holds remain.

The lead assigned `/root/guard` on `gpt-6.3-astra` at high effort. Project usage is unknown. The tests used disposable receipts and public task names. No model ran in the benchmark. The [setup and allowance checks](meter-preflight.md) remain open.
