# Candidate 1: the known faults are fixed

**Passed.** Built in `private/candidate-overnight`, a separate copy of fixed dev `167ecf8`, as commit `ad79095`. Nothing is installed.

| Fault | Now |
|---|---|
| Finished items vanished from the page at a new session | They stay listed and counted until their plan closes |
| An owner question left by a finished item was hidden | It appears under Waiting on you, until a later owner change names that item |
| A comma in an owner's wait was refused | Everything after `owner:` is one reason, unless what follows is plainly another item |
| `queue note` replaced text silently | It says what it replaced. `--append` keeps both. |
| A claimed item could not go back | `queue return <id> "<why>"` returns it with its id and rank. Only the session holding it may do so. |
| `finish` named Git-ignored files without a warning | It names them and says how to commit them |
| A refused claim did not say how to join | It names the command to run once the owner agrees |
| Test 10a in `test_harness_invariants` failed | The test was at fault. It picked up a setting from the session running it. It now clears that setting. |

**Checked.** Seven new tests all failed before the fixes and pass after. The eighth failure was the invariants test, which failed before and passes now. The full suite of 422 tests has 0 failures. Two are skipped because they need an old history file.

**One older test was changed.** It required finished items to disappear from the page at a new session, which is the first fault above. It now requires them to be counted.

**Limit.** A question is recognised by its question mark. A request for a decision written without one is not shown.
