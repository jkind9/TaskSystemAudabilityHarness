# Let an item name the check that decides its verdict · fix-verdict

**Keep the change.** A worker can no longer release dependent work by saying "adopted" or by running an empty script, as long as the item names its check. It costs about 18 tokens of reading.

[trial-gate](trial-gate.md) found the gap. A verifier that skipped its check, or ran one that checks nothing, still released work after an error of 9 against a limit of 2.

## What changed

`queue add ... --check "node check.cjs"` stores the command on the item. The item then shows it next to its adoption rule. `finish` refuses "adopted" for that item unless it ends with `--run` and exactly that command, and the command passes. "Measured" and the other verdicts work as before, and so do items without `--check`.

| Case, with the check named | Before | After |
|---|---|---|
| B waits on A alone, A says 9 is fine | B starts | B held |
| Verifier says adopted for a 9 without a script | B starts | B held |
| Verifier runs a script that checks nothing | B starts | B held |
| Verifier runs the check on a saved 2 | B starts | B starts |
| Six other bad cases (9, missing, disagreeing, two stale, interrupted) | B held | B held |

Three rounds gave the same table. Unrelated work could start in every case. The published build `0c3e9d1` still shows the fault, which proves the check can see one.

## Compared with the commit before it

| | Before | After |
|---|---:|---:|
| Promised behaviours that held | 13 of 13 | 13 of 13 |
| Text to read, about tokens | 3,246 | 3,264 |
| Words per sentence | 8.8 | 8.8 |
| Functions nested over three levels | 0 | 0 |
| Copied lines | 402 | 402 |
| Code lines, without tests | 18,093 | 18,096 |

The text is 55% of dev's 5,952. The limit is 60%. The suite ran 367 tests: 365 passed, 0 failed and 2 were skipped because they need the old release history. The new test fails on the code before the change.

This matched the prediction on the board, which allowed up to 60 more tokens.

## Limits

- The protection works only where the lead names a check. Nothing forces an item to have one.
- A worker who edits the check script itself is not stopped. The saved receipt holds the script's hash, so an audit can see it.
- Only scripts were used. No model has worked with the option yet.

## Correction to the trial-gate report

That report says a prediction was written before its first run. It was not. The script held only the required outcome for each case.

## Evidence

Before `b7b0d04ec36208f6c281f6305c5dfccec21d6d77` · After `8f8514cba04024704643d5272c89b6af08390425` on `builds/redesign` · Task 208 · No model tokens used

Logs are in `private/redesign-logs/fix-verdict/`.

| Command | Exit | Seconds | SHA-256 of its log |
|---|---:|---:|---|
| `node tools/redesign/8-conductor/gate-check.cjs 8f8514c` | 0 | 83 | `c6e5068961db917da5f8426c3712bef0297366ee33e8842252600eb88fb7fbcb` |
| `node tools/redesign/gate/gate.cjs b7b0d04 8f8514c --repo private/redesign-build` | 0 | 36 | `e4b63840efb61acfc1352e75d21180d2f459d5c2d0a979cbdb9e1151e53dd498` |
| `node tools/redesign/run-harness-tests.cjs private/redesign-build` | 0 | 193 | `da15f7bfd8cb177d57949886d88ea91b13b43b465a0e4992cc4a5ba26df2c406` |
