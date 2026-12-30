# Choosing a worker and proving who ran

Use the lead for a small fix. Require the named partner for an independent review. If it cannot run, hold the review and its dependants. A prepared brief earns zero runs. A missing usage record stops the campaign. The [request](../../../task_list/queue/route-plan.md) asks for a design. All receipts below are invented. Both directions still need [cross-routing](../../../task_list/queue/cross-routing.md).

## Choose before sending any input

Keep the lead fixed for each trial. Use one board and the [shared workflow](workflow-spec.md). The lead owns decisions and integration. Apply the same rule in both directions.

| Job | Claude Code lead, Haiku 5.5 | Codex lead, GPT-6 Luna |
|---|---|---|
| Parse one row or settle a shared interface | Haiku | Luna |
| Separate writing or source check | Compare eligible Haiku and Luna attempts | Compare eligible Luna and Haiku attempts |
| Required cross-provider image review | Luna must see the original capture | Haiku must see the original capture |
| Waiting help edit with permission to switch | Keep with Haiku if Luna has no allowance | Keep with Luna if Haiku has no allowance |

1. Check owner instructions, data access, allowed provider, model, effort and profile. Require the needed tools, context, media and write scope. A read-only reviewer can return findings. Require a fresh worker where independence matters. Hold if a required capability is missing. Never change a fixed trial.
2. Compare correct results on similar jobs first. Where quality is comparable, prefer lower expected total cost including handoff, checking and retries. Break ties by delay then fewer participants. Use a capable lead if evidence for optional delegation is absent. Record assumptions and alternatives.
3. Before dispatch, reserve worst-case tokens, spend and time under the run cap for all participants, including integration. Subtract previous charges and outstanding reservations once. Check each provider's remaining allowance too. Hold on an unknown balance. Observe the [campaign limits](../../../task_list/queue/RULES.md). A known shortage before dispatch can move an unclaimed flexible job. An actual limit or unknown spend stops the campaign. Resume only after reconciliation, restored capacity or an authorised new schedule within the cap.
4. Check current instructions, prerequisites, handles and claims. Reserve one writer per path and one user per shared editor. On refusal or interruption inspect the host first. Collect a live job by handle. Keep the claim and draft if status is uncertain. After confirmed exit preserve the draft, diagnose the failure and follow the board's [takeover rule](../../workflow.md). Resume under the same claim when permitted. Otherwise require a safe release, a fresh attempt ID and a new budget check. Never relaunch a returned result to recover missing evidence.

## What exists

From PowerShell use `$task = "$HOME/.claude/task-system/task.js"`. On a disposable board with a goal, for a required Luna review use `node $task queue add "Review view" --id view --model luna --lane review`. The lead reads `node $task next view --brief`. The worker with `HARNESS_LANE=review` checks `node $task next view --model luna` and claims with `node $task begin --from view --model luna --files review.md` before writing its report. Substitute the correct model label in the opposite direction. Leave flexible jobs unpinned. The installed help offers no reassignment flag. Respect a pinned item until its assignment is resolved.

Installed `queue-routing.js` compares supplied labels. In `queue.js`, a brief without a model can bypass the match. Closure records requested model and lane. The host must launch and identify the job separately.

- [Claude launcher](../../../harness/skills/night-shift/run.sh) defaults to Opus and writes a PID, JSON, stderr and exit marker. [Codex launcher](../../../harness/scripts/orchestrate-codex-worker.sh) pins GPT-5.4 and writes status and handoff. Both defaults fall outside trial permission. A status file alone cannot verify model and cost.
- [Conductor](../../../tools/redesign/8-conductor/trial.cjs) counts requests for Task or Agent by type. The [worker](../../../tools/discern/worker.cjs) sums Claude usage and leaves Codex dollars unknown. The [Codex runner](../../../tools/discern/codex.cjs) disables subagents. Keep the fixed comparison separate. Require a permitted host with observable child jobs for each live direction.

## Evidence for each attempt

Link the item, input revision, approved route and unique attempt to the host handle. Keep requested and observed provider, model and effort separately for lead and helper. Use host events to establish start, claim before first write, end state and returned paths or findings. Record a confirmed run under the observed identity even on mismatch. Hold on missing identity, disagreement or extra jobs. A sent brief with uncertain launch needs reconciliation.

Match each handle to one attempt. Check the host job list against the board in both directions. Compare writer intervals for the same file and editor. Keep raw receipts private. Count usage by type, price basis, wait and elapsed time for every attempt, including failures and refused work. Reconcile parent totals with child charges before adding. Unknown spend stays unknown. Trace each change used or rejected to its revision. Rerun the check on the joined revision before crediting an objective.

## Offline replay

Use [B5](use-cases.md) on separate copies. H and L stand for Claude Code with Haiku 5.5 and Codex with GPT-6 Luna. Both request high effort. The toy cap is 10 units. Two are spent and three reserved for the lead's check. Each candidate needs one allowance slot. The example assumes equal quality and delay. Costs are invented upper bounds. Choose the cheapest eligible option. No model or launcher runs.

Copy this block into Python 3.12 or run the PowerShell command below. For each independent case, the lead receipt combines planning and checking. The review costs three units. The check flags identity drift, missing meters, a duplicate receipt, an unexpected host job and an edit before its claim. A failed assertion stops the replay.

```python
from unittest import TestCase

check = TestCase().assertEqual
H = ("Claude Code", "Haiku 5.5", "high")
L = ("Codex", "GPT-6 Luna", "high")

def choose(lead, options, *, required=None, spent=2, reserved=3, claim=None):
    if claim:
        return "keep claim"
    eligible = []
    for model, permitted, tools, slots, cost in options:
        if required and model != required:
            continue
        if permitted and tools and slots > 0 and spent + reserved + cost <= 10:
            eligible.append((cost, model != lead, model))
    return min(eligible)[2] if eligible else "hold"

def inspect(requests, receipts):
    if not requests and not receipts:
        return "brief only", 0
    jobs = [row["job"] for row in receipts]
    runs = len(set(jobs))
    if any(row["units"] is None for row in receipts):
        return "stop unknown spend", runs
    if any(row["state"] == "limit" for row in receipts):
        return "stop and keep draft", runs
    if runs != len(jobs) or set(jobs) != requests.keys():
        return "reconcile jobs", runs
    for row in receipts:
        if row["actual"] != requests[row["job"]]:
            return "hold identity", runs
    if sum(row["units"] for row in receipts) > 10:
        return "stop over cap", runs
    writers = {}
    for row in sorted(receipts, key=lambda row: row["claim"]):
        path = row["path"]
        if path in writers and row["claim"] < writers[path]:
            return "hold overlap", runs
        writers[path] = row["release"]
        if row["state"] not in ("running", "returned"):
            return "hold and inspect", runs
        if not row["claim"] < row["write"] < row["release"]:
            return "hold write", runs
    if any(row["state"] == "running" for row in receipts):
        return "collect", runs
    for row in receipts:
        if not row["used"] or not row["rechecked"]:
            return "hold credit", runs
    return "verified", runs

def receipt(job, actual, units):
    return dict(job=job, actual=actual, units=units, state="returned",
                path=job + ".md", claim=1, write=2, release=4,
                used=True, rechecked=True)

for lead, helper in [(H, L), (L, H)]:
    own = (lead, True, True, 1, 4)
    peer = (helper, True, True, 1, 3)
    options = [own, peer]
    check(choose(lead, [own]), lead)
    check(choose(lead, [own, (*peer[:4], 5)]), lead)
    check(choose(lead, options), helper)
    check(choose(lead, options, required=helper), helper)
    check(choose(lead, options, reserved=5), helper)
    check(choose(lead, options, reserved=6), "hold")
    check(choose(lead, options, claim="draft"), "keep claim")
    for blocked in [(helper, False, True, 1, 3), (helper, True, False, 1, 3),
                    (helper, True, True, 0, 3)]:
        check(choose(lead, [own, blocked]), lead)
        check(choose(lead, [own, blocked], required=helper), "hold")

    requests = {"lead": lead, "review": helper}
    first = receipt("lead", lead, 5)
    second = receipt("review", helper, 3)
    check(inspect({}, []), ("brief only", 0))
    check(inspect(requests, []), ("reconcile jobs", 0))
    check(inspect(requests, [first, second]), ("verified", 2))
    shared = second | dict(path=first["path"])
    check(inspect(requests, [first, shared]), ("hold overlap", 2))
    later = shared | dict(claim=4, write=5, release=6)
    check(inspect(requests, [first, later]), ("verified", 2))
    check(inspect(requests, [first, second, second]), ("reconcile jobs", 2))
    extra = receipt("other", helper, 1)
    check(inspect(requests, [first, second, extra]), ("reconcile jobs", 3))
    missing = extra | dict(units=None)
    check(inspect(requests, [first, second, missing]), ("stop unknown spend", 3))
    live = first | dict(state="running")
    limited = second | dict(state="limit")
    check(inspect(requests, [live, limited]), ("stop and keep draft", 2))
    check(inspect(requests, [limited, live]), ("stop and keep draft", 2))
    for change, hold in [
        (dict(actual=lead), "hold identity"),
        (dict(actual=None), "hold identity"),
        (dict(units=None), "stop unknown spend"),
        (dict(units=6), "stop over cap"),
        (dict(state="limit"), "stop and keep draft"),
        (dict(state="running"), "collect"),
        (dict(state="refused"), "hold and inspect"),
        (dict(claim=3), "hold write"),
        (dict(used=False), "hold credit"),
        (dict(rechecked=False), "hold credit"),
    ]:
        check(inspect(requests, [first, second | change]), (hold, 2))
    print(lead[0], "passed")
```

```powershell
(Get-Content -Raw docs/harness-investigation/build/route-plan.md).Split('```python')[1].Split('```')[0] | python -
```

## Reproduction and limits

Adopt this design for testing. Independent reviewer `/root/route_check` (host selection `gpt-6.3-astra`, medium effort) replayed both lead directions. An additional running job that exceeded the budget stopped dispatch.

The PowerShell replay above exited 0 on Python 3.12.10. It printed `Claude Code passed` and `Codex passed`. Each direction checked 33 outcomes. Both held overlapping claims and allowed sequential reuse. A quota event stopped dispatch even with another worker running. An extra job without usage stopped spending.

At candidate `39609112644672e9738c4cbab580d02d1c34e3be` inspect the linked sources and [workflow](../../workflow.md). Installed harness `0a32cfc5264403f7f8316c236f08305a30290a87` carries the same launcher blobs. `node $task queue --help`, `node $task next route-plan --brief` and the task 228 claim exited 0. The sandbox denied Windows shell startup. Approved shell execution allowed the reads.

The lead reported Codex `gpt-6.2-sol` at high effort for `/root/routing`. Usage and cost are unknown. This design used zero benchmark calls. The replay assumes normalised host events and independent checks. It tests decisions on supplied claims and usage. Real host coverage and concurrent enforcement remain open. [Grader proof](../../../task_list/queue/grader-proof.md) must exercise real evidence formats before a [matched comparison](../../../task_list/queue/routing-test.md) can test routing gains.
