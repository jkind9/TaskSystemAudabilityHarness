# What the implemented candidate does

## In plain English

The old version published a result even though a check showed an export had changed zero to one. This candidate kept the task open and pointed to the failed comparison. It also told the worker which behaviour to preserve, kept a failed check visible in the handover and refused a conflicting model assignment. These differences appeared in local commands and hooks. We still need independent evidence about the code a model would write, the clarity of its explanation and the total tokens it would use.

## What changed from the previous comparison

The [previous run](progress-01.md) tested an optional reader. Its product is still available at `bea0339`. This run compares qualified Release 120 `88db08d` with `cfb460260338ab017b4f682684373375433a63a2` on the local branch `trial/implemented-120-checked`. The latter contains only harness changes over the qualified base. Its harness tree is `19eab6741fd1816fb186063b26a631f9b50acb29`. The working branch `candidate/fixed-88db08d` also contains the board and study.

| Same input | Qualified dev | Implemented candidate |
|---|---|---|
| A queue script exits zero but reports an incorrect export | Publishes the result | Refuses it, shows the discrepancy and keeps a full check with a hash |
| Only skipped tests in the Node text report | Accepts the zero exit | Keeps the task open |
| Export failed and display passed, with only the pass in the worker's summary | The explanation loses the failure | The explanation and the worker's reply include the failed export |
| First tool call on an ordinary coding task | No task reminder | Sends the purpose, scope and caller check in 173 bytes |
| Same tool call again | 0 bytes | 0 bytes |
| Explicit model on an ordinary task | Unsupported | Accepts the matching label. A different worker label cannot finish it |
| Earlier programme's 14 verified check files | 58,108 bytes in full | 21,238 bytes through the shorter view |

The [paired examples](../study/implemented.test.cjs) go through the real task commands and the local Codex and Claude dispatchers. The last runs in the [comparison log](implementation-comparison.txt) use the corrected product. Each removal test reverses one change in a separate copy and repeats the same examples. The corresponding difference disappeared each time. The scripts prescribe the actions. They do not measure independent model decisions.

## Behaviour and limits

1. **[Accuracy](../docs/tasks/checks/24.json)**. The normal `finish --run` path checks recognized comparisons and Node's explicit `--test-reporter=spec` summary. Unknown queue formats still rely on the command's exit status. Ordinary verified tasks still need a nonempty list of passing comparisons. Keep assertions for the requested change and for existing callers. A failed attempt stays on disk. Review it for private material before sharing it.
2. **[Language](../docs/tasks/checks/25.json)**. Completion keeps one In plain English section. It carries the purpose, reported failure, known check counts, limits and what to do before depending on the result. For manual checks use clear outcomes such as `export -> failed`. The helper can recognize explicit failures. It cannot judge arbitrary prose or catch every contradiction. Two independent readers still need to test comprehension.
3. **[Dynamic context](../docs/tasks/checks/26.json)**. The first relevant tool call gets a task reminder. A changed scope refreshes it. The queue still gives priority to holds and cancellations. A long instruction points to the complete record. Resume and compaction recover the explanation when it adds information. Each reader has its own cursor. A missed write can retry. A successful write establishes only what the hook emitted. The opt-out remains `HARNESS_BOARD_CONTEXT=off`.
4. **[Model routing](../docs/tasks/checks/27.json)**. An explicit assignment persists through restart. Conflicting worker labels stop a claim, handover or finish. A matching label is a worker declaration. Only a separate provider receipt could establish what actually ran. Automatic live switching, launching and spending remain off.

## How to try the controls

From a disposable checkout use `node harness/task-system/task.js` for the commands below. No change to the installed harness is required.

- For ordinary work, add `--model <versioned-label>` to `begin`. The approved launcher must supply the same `HARNESS_MODEL` for the task and any takeover. Leave the option out to retain the default.
- For a stage use `queue add "<title>" --id <id> --model <label>`. A dispatcher can read `next <id> --brief`. The existing explicit claim remains available with `begin --from <id> --model <label> --files <paths>`. Without a worker label this only records a request. An adopted or verified finish needs the matching worker label. The ledger records the request and available worker declaration separately.
- For a read-only recommendation use `begin "<title>" --recommend <snapshot.json>` or `next <id> --recommend <snapshot.json>`. Use the exact title or stage ID as the target. The [sample input](../harness/task-system/tests/test_candidate_model.js#L46) constructs an offline example with invented values. Supply trusted information for one provider, matching role, effort, access boundary and tools. Give each version a unique ID. Include comparable total cost and allowance needs for the whole job, including review and any handover. Times are Unix seconds. Account windows use percentage points and expire after five minutes or at reset, whichever comes first. The cheapest eligible choice wins, subject to the owner's choice. Evidence and account data are supplied by the caller. No account is queried or reserved.
- To inspect a recorded run, use `node harness/task-system/check-output.js <file> <sha256-from-the-record>`. Verify current ordinary delivery separately with `finish --verify <id>`. The shorter view is optional. The finish checks and handover use the new behaviour automatically.

## Costs and checks

The permanent instructions grew from 7,152 to 7,400 bytes in matched paths. The first reminder cost another 173 bytes in each dispatcher. In a separate invoice case it cost 188. Unchanged repeats cost zero in both cases. The reader kept the summary counts for 116 passing tests, diagnostics, omissions and links to full records. The 63.5% smaller read covers only those 14 files. Reopening every log would total 79,346 bytes. No token, price or time saving is established.

The first candidate `d186b0b` failed one existing test. It labelled the numerical result “error 0.31” as a failed check. The [correction](../harness/task-system/tests/test_candidate_english.js#L9) distinguishes measured error from explicit failure. The [candidate log](implementation-candidate.txt) keeps the first attempt and the corrected run. The [control log](implementation-control.txt) uses the same qualification method.

The control passed 415 checks plus 2 checks with tagged history. The candidate passed 428 plus the same 2. All 417 original test names and statuses matched. The 13 additions passed. Both runs passed 21 validations. The 18 quick checks are included in those totals. The optional dead code scanner was unavailable because knip was absent.

[Study checks](implementation-study.txt) include 39 checks on the updated study checkout and one historical removal check on its original product. That historical test deliberately requires the previous tree. Its old schedule remains unstarted and names the earlier reader. It cannot authorize a comparison of this revision.

```powershell
git diff --check 88db08d trial/implemented-120-checked
node study/qualify.cjs 88db08d860fbde9c946de42a47d8099229121fcf dev
node study/qualify.cjs cfb460260338ab017b4f682684373375433a63a2 candidate
node --test --test-reporter=spec study/implemented.test.cjs
```

Reproduce historical receipts at their own commits. Several source files have changed since those checks. Before any live work, verify the deployed baseline, approve an updated schedule with independent assessment, pin models and set a spending cap. Release 120 deployment and main reconciliation remain separate. No installation, push, model launch or live benchmark took place.
