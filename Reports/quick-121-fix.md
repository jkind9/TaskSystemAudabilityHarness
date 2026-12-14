# Fix for the QUICK queue timeout

14 December 2026

## In plain English

The candidate stalled while starting a check inside the Windows benchmark worker. The worker already collects output in files. The candidate tried to create a second connection for that output and got stuck before its own timer could start. The fix reuses the files.

A second problem affected the evidence. The worker put its summary after `--run`. The harness passed those words to the test program. I changed the queue instructions to show the correct order. The revised example preserved the summary and the unchanged benchmark grader accepted the offline delivery.

The fixed product is `73c14afa99a1a155a0461319b16440887ee23fac` on `trial/quick121-finish`. The [live result](quick-121-live.md) still counts as a timeout. No model ran during this investigation. No installation changed.

## Replay of the Haiku case

The [offline test](../study/quick-finish.cjs) verifies the archive hash from `quick121a`, restores the original files, task board and Git baseline in a fresh directory, and runs the installed task CLI in the benchmark's offline Windows AppContainer. Each replay gets a new disposable home. The outer diagnostic timeout is 20 seconds. The original live limit was 200 seconds.

| Product and command | Finish | Task record and result | Independent score after a scripted local commit |
|---|---:|---|---|
| Original `cfb4602`, as sent | Timed out at 20.016 s | Task open, no ledger entry | No delivery |
| Fixed `73c14af`, as sent | 1.435 s | Closed, generic summary, extra arguments in the command | 0 of 1 accepted |
| Fixed `73c14af`, documented order | 1.611 s | Closed, intended summary and exact command preserved | 1 of 1 accepted |

Both fixed cases passed all seven checks and caught three seeded defects. The replay checked the saved output, all three input hashes, receipt hash, committed ledger and the next unclaimed review from a fresh reader. The test script performed the commit in the disposable copy. A live model still needs to make the same decisions.

### Why the old command lost credit

The command following `--run` includes every remaining argument. The benchmark requires the record to show the requested test command with its outcome. With the old order the test actually received four more arguments. It ignored them and exited zero. The grader rejected the record. The [queue guide](../harness/skills/experiment-queue/SKILL.md) now shows this order.

    node task.js finish --item median --verdict adopted --summary "Added median and tested odd, even and empty inputs." --left "none" --run node test/stats.test.js

The CLI still passes arbitrary program arguments through unchanged. A worker that ignores the new example can still make this mistake.

## What isolated the stall

Outside the Windows worker, both command orders finished in under a second. Inside the worker a minimal child that printed one line to each stream completed directly. With nested pipes it stalled inside the call that starts the child. The same probe completed in 211 ms when it inherited the output handles. Changing only [the supervisor](../harness/checks/bounded.cjs) brought the archived finish down to 1.398 seconds. The guide change came afterwards.

The supervisor reuses the existing handles only on Windows when both outputs are regular files. It keeps the other execution paths and the original deadlines. The [regression test](../harness/task-system/tests/test_lean_checks.js) failed before the change and now verifies both streams and a nonzero exit status. The normal process-tree timeout test passed. A deliberately slow command inside the restricted worker stopped, and a second check ran successfully. The supervisor reported `CLEANUP_FAILED` because Windows did not confirm whole-tree cleanup. The direct test process was gone. This condition remains a failed check.

## Verification

[Full qualification log](quick-121-qualification.txt) for harness tree `8d608d9f51529e5289a385c50518fb9e9cc3354e`. The main suite passed 429 tests. Both version tests then passed in the tagged history checkout, for 431 distinct passes. All 18 quick checks and 21 validations passed. Removing the one new regression test from the list of names and outcomes reproduced the original 430-test digest `985900ca2fb32587d7f7b129acbd1a49c34a716d17ec00af7e58098e6501e875`.

Run from the study checkout on this Windows machine. These commands use the existing isolated controller and saved case archive. The control command checks for the original timeout.

    node study/quick-finish.cjs --control
    node study/quick-finish.cjs
    node study/quick-finish.cjs --run-last
    node study/qualify.cjs 73c14afa99a1a155a0461319b16440887ee23fac quick-finish

The live campaign stays pinned to `cfb4602`. These offline tests cannot restore its missing meter or establish whether a model will follow the revised instructions. A new live run needs separate approval.
