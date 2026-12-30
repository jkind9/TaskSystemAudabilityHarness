# Can each assistant lead the other?

**Inconclusive in both directions.** Zero live attempts ran. Neither route has a provider receipt, a returned edit or a lead's integration check. Hold both routes out of [workflow-build](../../../task_list/queue/workflow-build.md) and [routing-test](../../../task_list/queue/routing-test.md). The [request](../../../task_list/queue/cross-routing.md) requires the actual model and token count for each participant.

The installed queue let a second session claim a different item listing the first writer's draft. It printed a warning after opening the second record. A lead must check path ownership before dispatch. Keep a job with conflicting paths on hold until the writer releases them.

## Proposed assignments once launches are permitted

| Job | Claude Code leads with Haiku 5.5 | Codex leads with GPT-6 Luna |
|---|---|---|
| Small correction or shared interface | Haiku | Luna |
| Isolated edit requiring the other provider | Luna claims and returns the edit. Haiku checks integration. | Haiku claims and returns the edit. Luna checks integration. |
| Flexible waiting edit when the other side has insufficient allowance before dispatch | Haiku may take an unclaimed edit within its allowance. | Luna may take an unclaimed edit within its allowance. |

Follow the [routing rule](route-plan.md) and [one writer per file](../../workflow.md). Hold a required pairing if the partner lacks capacity. At an actual limit or unknown spend stop dispatch. Reconcile usage and live handles. Preserve the draft and claim until safe resumption or release. A known shortage before dispatch permits moving eligible waiting work only.

## Repeat the offline checks

I used candidate `f1385bf2fcc5abab1729fb02c081d978b9db1acb` and installed harness `0a32cfc5264403f7f8316c236f08305a30290a87` on Windows with Node 22.21.0. Ordinary shell startup failed before Node with access denied. Per-command approval allowed the offline checks. The lead reported Codex `gpt-6.2-sol` at medium effort for `/root/cross`. Project usage and cost are unknown.

Use the installed fixture at `$HOME/.claude/task-system/tests/queue-fixture.js` for a fresh Git repository and scratch home. Its repo function takes a test context with an after method. Leave scratch boards in temporary storage. Use its installed `CLI` as `T = node "$HOME/.claude/task-system/task.js"`. Set child process variables only. The two synthetic sessions use `CODEX_SESSION_ID` values owner and guest. Set `HARNESS_LANE` to main and review respectively. Set `HARNESS_MODEL` to the lead label in both. Run three times per (lead, peer) pair with (haiku, luna) and (luna, haiku). These strings are labels.

1. As owner run `T queue goal --goal "Offline check" --target "Keep the draft" --done "Marker matches"`. Add draft and required using `T queue add draft --id draft --model <peer> --lane review`, substituting the second ID for both instances of draft. Add `T queue add flex --id flex`. All exited 0.
2. Owner's `T next draft --brief` exited 0 with a claim instruction. Test `T next draft --model <label>` and `T begin --from draft --model <label> --files draft.txt`. Owner with the peer label failed on lane. Guest with the lead label failed on model. Each refusal exited 1. Guest with the peer label passed both commands with exit 0. The explicit label overrode the environment. Check for `status: taken` before writing the exact bytes `partial` to draft.txt.
3. Simulate low peer allowance by withholding further peer claims. Owner's `T begin --from required --model <lead> --files required.txt` exited 1. Owner's `T begin --from flex --model <lead> --files flex.txt` exited 0. Compare draft.txt and both draft.md and required.md under task_list/queue byte for byte against their values just before the shortage. Check flex.md is taken. All six boards preserved the three files. This was manual selection of a waiting item.
4. On one additional board per direction repeat with `--files draft.txt` for flex. The first exploratory run expected refusal and failed its assertion. Both fresh probes reproduced exit 0 with “also lists draft.txt”. Each retained the original draft bytes. Stop before writing under the second claim. This tests claim behaviour only. An actual overwrite was never attempted.

The [route-plan Python replay](route-plan.md#offline-replay) exited 0 for both leads. Its invented receipts count a brief alone as zero runs and reject overlapping writers. Automatic review initially denied running the uninspected block. Reading the entire block established it only tests in-memory examples and prints results. The reviewed command then ran.

`node --test --test-name-pattern="shortages|handoff|meter" tools/redesign/practice/grade.test.cjs` exited 0 with four groups passing. The [examples](../../../tools/redesign/practice/grade.test.cjs) repeat refusal, interruption, unknown usage and low allowance three times per direction. They reject missing helper receipts and a failed joined check. These simulations supply their own host events.

## What prevents a live decision

The [launch hold](../../../task_list/SESSION.md#launch-controls) applies even though the owner permits Haiku and Luna on this PC. A terminal can run the queue. The session's agent selector supplies no verified Claude Code and Codex pair with independent usage records. The [Claude launcher](../../../harness/skills/night-shift/run.sh) defaults to Opus. The [Codex launcher](../../../harness/scripts/orchestrate-codex-worker.sh) requests GPT-5.4. Both fall outside this trial. The separate [Codex runner](../../../tools/discern/codex.cjs) disables subagents. No live refusal was observed.

[Preflight](meter-preflight.md) reported the isolated Luna profile missing and the pinned Claude kit absent. A separate [Luna sign-in](../../../task_list/queue/trial-codex.md) remains with the owner. I did not access profiles or credentials. [Practice metering](practice-meter.md) still lacks a provider-enforced maximum. Require working isolation, verified allowance, approved limits and complete child billing before launch.

The [schedule](benchmark-plan.md) requires three fresh boards per direction at high effort. For every attempt match the host handle to the observed provider, model and tokens. Verify claim before write, returned bytes used and the lead's fresh check against the combined result. Require all three complete receipts per direction. Keep the comparison builds separate.
