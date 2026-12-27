# Read Python files that start with a byte-order mark · fix-bom

**Keep the change.** The nesting check now works on Python files saved by Windows PowerShell. Before, it called them unreadable and skipped them.

PowerShell puts an invisible byte-order mark at the start of a file it saves as UTF-8. Python ignores the mark when it runs a file. The parser the check uses does not. In the [first look](early-look.md) this hit 4 of the candidate's 9 sessions, and in those it hit every script: 5, 5, 7 and 8 files.

The fix drops the mark before parsing. It is one line in `checks/complexity.py`.

| | Before | After |
|---|---|---|
| A function two levels deep in a marked file | unreadable | depth 2 |
| Promised behaviours that held | 13 of 13 | 13 of 13 |
| Text to read, about tokens | 3,264 | 3,264 |
| Suite | | 366 of 368 passed, 0 failed, 2 skipped |

The new test fails on the code before the change. The two skips need the old release history. This matched the prediction on the board: no change in text and no other test affected.

The suite runner now uses more processor cores when they are free. This run took 150 seconds against 193 for the one before, while other checks were running.

Limit: files saved as UTF-16, another PowerShell default, are still unreadable. None appeared in the 18 sessions.

## Evidence

Before `8f8514cba04024704643d5272c89b6af08390425` · After `649536aa0a2f51c92bfd603eca1d93fc827abae9` on `builds/redesign` · Task 211 · No model tokens used

| Command | Exit | Seconds | SHA-256 of its log |
|---|---:|---:|---|
| `node tools/redesign/gate/gate.cjs 8f8514c 649536a --repo private/redesign-build` | 0 | 44 | `36c628f8740bc48c6a31a33f990f5bf36c20ac6838e5eec76df1dbcfade39439` |
| `node tools/redesign/run-harness-tests.cjs <clean copy of 649536a>` | 0 | 150 | `88b1b6dc9b2d66b411180803c1bc0b6031797ab78967f1eeaee7e63f72ed0642` |

Logs are in `private/redesign-logs/fix-bom/`.
