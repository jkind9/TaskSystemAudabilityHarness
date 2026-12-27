# Do not let a stray unreadable folder stop the queue · fix-unreadable

**Keep the change. Without it the build would probably have failed the coding comparison.** In the first real practice run on Haiku, the candidate stopped after one of two items. A test the worker ran had left a temporary folder that nobody could read inside the container. The build then refused to close item 1 and refused to start item 2. The worker could not delete the folder and gave up.

dev skips such a folder and names it in the record. The candidate had become stricter than that.

| An unreadable folder that holds | Before | After |
|---|---|---|
| nothing the task or Git knows about | `begin` and `finish` refuse | both go on, and the record names the folder |
| a file the task lists | `finish` refuses | `finish` refuses |
| a file Git tracks | `begin` and `finish` refuse | `begin` and `finish` refuse |

The refusal exists so that a task cannot be certified while part of its work is hidden. That still holds. A folder that neither Git nor the task knows about cannot hide any of it.

| | Before | After |
|---|---:|---:|
| Promised behaviours that held | 13 of 13 | 13 of 13 |
| Text to read, about tokens | 3,318 | 3,318 |
| Code lines, without tests | 18,127 | 18,138 |

The suite ran 371 tests: 369 passed, 0 failed, 2 skipped. The new test locks real folders. It fails on the code before the change.

## Limits

- A folder that is unreadable at `begin` and readable at `finish` would have its files counted as this task's work.
- Whether a full coding session now closes both items is still to be shown by a second practice run.

## Evidence

Before `bcadb77e656543e441dcbdd8f1f86c04b2383f29` · After `2f06f5cd0857e5f37552b48ea1f1263aea61d006` on `builds/redesign` · Task 220 · No model tokens used by the fix

| Command | Exit | Seconds | SHA-256 of its log |
|---|---:|---:|---|
| `node tools/redesign/gate/gate.cjs bcadb77 2f06f5c --repo private/redesign-build` | 0 | 26 | `003f6338d5cc2761e0b694447961441a027c7fa3fa2617e3d805dfdfb1f95b6e` |
| `node tools/redesign/run-harness-tests.cjs <clean copy of 2f06f5c>` | 0 | 77 | `5c47775911a6bc8348d8c58664e50ddfc7ea617cd97f5ae0c7077bf40e60944f` |

Logs are in `private/redesign-logs/fix-unreadable/`. The session that showed the fault is `private/discern/coding/campaigns/practice-haiku/bcadb77.file_backup.1`.
