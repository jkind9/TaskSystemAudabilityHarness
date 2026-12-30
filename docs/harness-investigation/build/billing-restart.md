# The Conductor and the report reader stay stopped after a restart

**The Conductor is repaired. The gate reader is not.** With simulated jobs, a bare restart of the Conductor started nothing after a quota refusal, after incomplete usage and after a crash. Every simulated charge was counted once. The same repair now covers the report reader in `tools/discern`.

**The gate reader still forgets a stop.** It is `tools/redesign/gate/readers.cjs`, the reader this item was written about. A restart after a quota refusal still made 13 new starts. A restart after incomplete usage still made 12. The fix waits for the owner, because the frozen comparison hashes that folder.

No model was called. Every charge and clearance here was invented. This clears no live run.

## Request

[billing-restart](../../../task_list/queue/billing-restart.md) asks for no new jobs after a quota refusal or partial usage, and for each attempt to be counted once. It follows the [cost rehearsal](cost-rehearsal.md) and the [DISCERN repair](quota-restart.md).

## Before the change

The base was candidate `868cc69900127fae71fd6e8e1cfd429bfbde23ed` on Node 22.23.5.

| Controller | Starts in first run | New starts after quota | New starts after partial usage |
|---|---:|---:|---:|
| Conductor, `tools/redesign/8-conductor/trial.cjs` | 4 | 2 | 1 |
| Gate reader, `tools/redesign/gate/readers.cjs` | 4 | 13 | 12 |
| Report reader, `tools/discern/reader.cjs` | 4 | 6 of 6 | not run |

The first two rows come from the rehearsal test as it stood. The last row comes from a separate probe with a replaced Codex. The report reader saved nothing between runs. Its first four charges, 12 tokens, were lost. The restart reported 18 tokens when 30 had been spent.

## What changed

- The Conductor now runs through `dispatch` in `tools/discern/meter.cjs`. That is the DISCERN controller from task 250. `meter.cjs` and `plan.cjs` are unchanged.
- The Conductor saves each charge as soon as the job ends, before copying or grading.
- `trial.cjs rehearse` deletes the runs folder when it ends. It now refuses to start if that folder exists, because the folder holds the charges and the stop.
- The Conductor plan now also records the hash of `meter.cjs`.
- The report reader runs through the same controller. It keeps each reading in a `reading` folder inside the campaign.

Four effects follow from using that controller:

- The cap is part of the saved plan. Repeating a Conductor run with a different cap is refused.
- A Claude job with no exit code or no dollar charge now stops the Conductor. The old Conductor did not check either.
- After a real crash a `controller.lock` file remains. A restart refuses to run until someone removes it.
- Repeating a finished report reading returns the saved readings and starts nothing. A different number of readings is refused.

## Checks

The [test](../../../tools/discern/tests/cost-rehearsal.test.cjs) runs each command in its own process. It counts starts in a file outside the controller. Each job costs three tokens. Both controllers gave the same counts.

| Situation | Starts in first run | Starts in three bare restarts | Total reported each time |
|---|---:|---:|---:|
| Quota refusal | 4 | 0, 0, 0 | 12 |
| Incomplete usage | 4 | 0, 0, 0 | 12 known, held as unknown |
| Crash before the charge was saved | 5 | 0, 0, 0 | 12 known, held as missing |
| Crash just after the charge was saved | 5 | 0, 0, 0 | 15 |

After a crash the first restart was refused by the lock. The three restarts in the table came after the lock was removed.

The cleared retry ran in this order:

1. A clearance for another campaign started nothing.
2. The old clearance started nothing on a changed plan, in the same folder or a new one.
3. The right clearance started the refused job and the waiting fifth job. The refusal came back. The total was 18.
4. The used clearance started nothing. Three bare restarts started nothing.
5. A new clearance started one job. The total was 21, from seven starts.

| Command | Result |
|---|---|
| `node --test tools/discern/tests/cost-rehearsal.test.cjs`, before | Exit 0. 2 of 2, recording the faults. |
| The same command, after, three times | Exit 0 each time. 10 of 10. |
| `node --test "tools/discern/tests/*.test.cjs"` | Exit 0. 98 of 98. |
| `node --test tools/redesign/gate/readers.test.cjs` | Exit 0. 3 of 3. |
| `node tools/redesign/8-conductor/cases.test.cjs` | Exit 0. 45 of 45 case checks. |
| `node tools/redesign/8-conductor/practice.test.cjs` | **Exit 1.** It needs commit `4a0b688` in `private/conductor-trial/build`. That folder is not on this PC. |

The last two ran with `TEMP` and `TMP` set to a fresh folder under `private/conductor-trial`. The order `schedule` gives was the same before and after for a set of four placeholder versions. The rehearse check was added to the test after the run of 98. The exit code check was added later still. The final test passed 10 of 10 in three more runs.

Four planted faults were each caught in a throwaway copy:

- Saving the Conductor charge after grading failed one test.
- Treating an incomplete reading as complete failed one test.
- Removing the rehearse check failed four tests.
- Removing the line that sets exit code 1 failed all four Conductor tests.

## Assertions changed in the rehearsal test

- **Removed:** the four Conductor lines, which recorded 4 first starts and then 2 and 1 new ones. The last two recorded the fault. The new tests check the same situations and require zero new starts.
- **Restored after review:** the Conductor command must exit 1 whenever it stopped. My first version of the test had dropped that check. The independent check found the gap.
- **Kept:** the gate reader's 13 and 12. A comment now says they record a fault.
- **Kept:** the DISCERN lines and the team bill.

The original diagnostic stays in Git at blob `3b89c322a53a30ec51e54abdc7e1ce9ccea68c21`.

## Proposed gate reader change, not applied

In `collect` in `tools/redesign/gate/readers.cjs`, replace `pool` with `dispatch`. Give it one row per vote. Save the charge, with its partial flag, before the vote. Keep refused and unreadable replies as attempts, so their tokens stay in the total. The `haiku` and `luna` wrappers in `tools/redesign/9-style/pilot.cjs` must also return the partial flag, the exit code and, for Haiku, the dollar charge. The controller checks one client per campaign, so the two models need separate campaigns or a change there.

Both folders are hashed by `freeze.cjs`. Every freeze made before the change would need redoing.

## Records now out of date

- `freeze.cjs` hashes all of `tools/discern`. The report reader and test edits change that hash too. No saved comparison freeze was found in the folders searched. Any freeze made before this change would fail its check.
- [trial-plan.md](trial-plan.md) records hashes for `trial.cjs`, `tools/redesign/8-conductor` and `tools/discern`.
- [grader-proof.md](grader-proof.md) records the hash of `trial.cjs`.
- [quota-restart.md](quota-restart.md) and `task_list/checks/250.json` record the old rehearsal test.

These describe earlier states and were not edited.

## Limits found by the independent check

A separate worker confirmed the required behaviour for both controllers and found these limits. `meter.cjs` was left alone because the comparison with dev uses it. They apply to every controller that uses it, unless a line says otherwise.

- **Accidents, not tampering.** Deleting the whole ledger folder lets jobs start and loses charges. So does deleting a refused row with its line in `starts.jsonl`. Editing both receipts can clear a stop or hide spend.
- **Failed worker.** After a worker exits 1 with a complete charge, a bare restart starts the next job. No charge is lost.
- **Crash during a cleared retry.** If it falls between archiving the refused row and the new start, a bare restart starts jobs.
- **Unsaved charge.** A crash before a charge is saved leaves that charge out of the total. The run holds instead.
- **Helpers.** A Conductor session that uses a helper now holds for good. Real clients have no way to clear a hold.

## Still open

- `tools/discern/reader-open.cjs` and `replay-reports.cjs` call `pool` directly and save results only at the end. By reading, they have the same fault. Neither was run.
- No real client, allowance, clearance or provider bill was tested. Real clients supply no clearance, so a real refusal stays stopped.
- `trial.cjs report` leaves refused attempts out of its table. `trial.cjs run` prints the total over every attempt.

## Decision

**Inconclusive**. The Conductor part meets the rule in simulation, within the limits above. The reader part does not, because the gate reader is unchanged.
