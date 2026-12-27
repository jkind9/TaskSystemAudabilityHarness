# List a new file without a command · fix-new-files

**Keep the change.** When a worker creates a new code file, the write gate now lists it on the worker's one open task. Before, the gate refused the write, and the worker spent two or three turns to list the file and write it again.

In the [first look](early-look.md) this happened 9 times in 4 of the candidate's 9 sessions. Every refused file was a new script. Each turn cost 45,000 to 80,000 tokens. The real saving will show in `second-look`.

| A write to | Before | After |
|---|---|---|
| a file that does not exist yet, with one open task | refused | allowed, and listed on the task |
| an existing file the task does not list | refused | refused |
| any unlisted file, with two or more open tasks | refused | refused |
| a file another session's task lists | refused | refused |
| a second code file with no open task | refused | refused |

The record still names every file, so the trail is as complete as before. The journal notes each addition.

| | Before | After |
|---|---:|---:|
| Promised behaviours that held | 13 of 13 | 13 of 13 |
| Text to read, about tokens | 3,264 | 3,283 |
| Code lines, without tests | 18,097 | 18,109 |

The suite ran 369 tests: 367 passed, 0 failed, 2 skipped. Two older tests expected a refusal for a file that did not exist. They now create the file first, so they still test the refusal for existing files.

My first version let a second code file through with no open task, because of a mistake in one condition. An existing test caught it before the commit.

## Limits

- A worker can now create an unrelated new file under its open task without being stopped. The record shows it, but nothing asks whether it belongs.
- I wrote the acceptance rule before the change but no prediction on the board.

## Evidence

Before `649536aa0a2f51c92bfd603eca1d93fc827abae9` · After `c9ce8612096ec026b33645a730c4fab26af7d7d5` on `builds/redesign` · Task 213 · No model tokens used

| Command | Exit | Seconds | SHA-256 of its log |
|---|---:|---:|---|
| `node tools/redesign/gate/gate.cjs 649536a c9ce861 --repo private/redesign-build` | 0 | 65 | `e1c9d348792fd9677fc04e2d5ffb4b8e0dc4e6f22d22695c3631e49963832e3b` |
| `node tools/redesign/run-harness-tests.cjs <clean copy of c9ce861>` | 0 | 139 | `9bce9755fa90a9a670838bf0e2d97cf5a948382aa442ea4acc8a665c46319755` |

Logs are in `private/redesign-logs/fix-new-files/`.
