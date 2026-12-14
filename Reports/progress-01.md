# Quick checks and a sample of the full suite

## In plain English

Both versions passed all 38 selected checks. They sent the same amount of text during the coding and queue examples. The optional reader helped with long lists of comparisons but shortened none of the 14 saved checks from this programme. Before spending money on a live comparison, test a shorter view of the format these checks actually use.

## Results on 14 December 2026

| What ran | Qualified dev | Candidate |
|---|---:|---:|
| Quick checks for coding, queues and returning to work | 18/18 | 18/18 |
| Checking saved proof against the delivered files | 10/10 | 10/10 |
| Queue pauses, interruptions and cancellation | 7/7 | 7/7 |
| Keeping In plain English with the work | 3/3 | 3/3 |
| Context sent in the coding example | 104 bytes | 104 bytes |
| Context sent in the queue example | 2,069 bytes | 2,069 bytes |
| All 14 saved check records returned to the reader | 58,108 bytes | 58,108 bytes |

The first four rows cover 38 distinct checks out of 417. The sample targets the change and its risks. The test names and outcomes matched with no skips. The quick tests took 25.58 seconds on dev and 29.02 on the candidate. The 20 extra tests took 49.74 and 27.53 seconds respectively. Each group ran once per version, with order reversed for the second group. These times cannot establish a speed difference.

## Why the reader made no difference here

The [reader](../harness/task-system/check-output.js) shortens checks that return a list of claims with actual and expected values. All 14 verified receipts from the [offline study](offline.md) used Node's text test reporter. Each came back byte for byte unchanged. The other nine results are reports, outside the reader's scope. The coding and queue examples do not invoke this optional command.

The four structured examples returned 55,434 bytes in full and 28,324 with the short views and both full failure logs. Reopening every log took 56,659 bytes. Those examples show where the command helps. They do not establish a saving on typical work. No model was called and no tokens were measured.

## Reproduction and limitations

The [log](progress-01.txt) includes the full revisions, commands, named tests, both study attempts and the per-record byte comparisons. Use fresh local copies and separate temporary homes with Node 22.23.5. In each product's harness folder run the following commands.

```powershell
node tools/render.cjs
node --test --test-concurrency=2 --test-reporter=spec task-system/tests/test_fast_scenarios.js task-system/tests/test_board_context.js
node --test --test-concurrency=2 --test-reporter=spec task-system/tests/test_verified_check.js task-system/tests/test_queue_hold.js task-system/tests/test_plain_english.js
```

Use qualified dev `88db08d` and candidate `bea0339`. Their generated instructions and hooks match the [control](../kept-data/qualified-120/A1.json) after replacing local paths as in [the qualification check](../study/qualify.cjs). The deployed harness still uses the earlier dev files.

The extra study checks ran on `dcbc916`, which has the same harness as the candidate. The first run passed eight of nine. Removing the temporary copy's Git remote dropped its last reference to the trial. The comparison test then made a second copy that could not check out the trial. Restoring the local branch in the temporary study copy fixed the setup. No code changed. All nine checks passed on repeat.

```powershell
node --test --test-concurrency=2 --test-reporter=spec study/logs.test.cjs study/callers.test.cjs study/order.test.cjs study/handoff.test.cjs study/combine.test.cjs
```

To repeat the receipt comparison, use the study root at `dcbc916`. For each [ledger entry](../docs/tasks/results.jsonl) with a verified result, check the file hash against the ledger. Run `node harness/task-system/check-output.js <result.path> <result.sha256>` and compare standard output directly with the original file bytes. The log lists every input and digest.

The next useful offline check would cover text output with late failures, skipped tests, missing evidence and changed files. Require the reader to preserve every failure and caveat and keep the original proof accessible. Include the cost of reopening the logs. The two live stages remain unstarted.
