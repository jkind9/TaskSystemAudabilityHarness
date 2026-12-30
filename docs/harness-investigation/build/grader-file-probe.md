# Can the grader's reachability check tell a readable file from a protected one?

**Yes, on dummy files in a real sandbox. This gives no clearance to run real workers.** The old check called a readable file blocked. The corrected check fails when that file is exposed. It has not run in the real grader home, which is incomplete on this PC. Keep [practice-again](../../../task_list/queue/practice-again.md) on hold.

[Task 258](../../../task_list/queue/grader-file-probe.md) started from candidate `2265e7a707f00e3ef6f00def769388b7495ee756`. The change is in the [grader](../../../tools/discern/coding_grade.py), in the reachability check only. The [new test](../../../tools/discern/test_grader_file_probe.py) uses invented files. No model, grade, download or install ran.

## The fault

The old check listed every path as a folder and called any error "blocked". Its path lines ran in Ubuntu as UID 1000 on five dummy paths. The command exited 0.

| Dummy path | Old answer | New answer |
|---|---|---|
| Readable file | blocked | readable file |
| Readable folder | open, 0 entries | readable folder |
| Absent path | blocked | missing |
| File with no permissions | blocked | denied file |
| Folder with no permissions | blocked | denied folder |

The old `check` command also exited 0 whatever it printed.

## What the check does now

- It opens a file without reading it. It both lists and enters a folder.
- A folder that can be listed or entered, but not both, gets its own answer. That answer never counts as blocked.
- A path under a closed folder is "denied". Any other error is named and fails the check.
- The four protected paths are unchanged. Each must be readable outside the sandbox. Inside, it must be missing or denied.
- If a protected path is a link, the file it points to must also be out of reach inside.
- Five dummy controls must each give their known answer inside the sandbox: a readable folder, a readable file, a denied file, a denied folder and an absent path.
- The network counts as blocked only when the system reports no route and the sandbox has its own network, separate from this PC's. A refused or timed-out connection fails.
- Any failure is named and the command exits nonzero.

## Two faults found by the independent check

The first corrected version, SHA-256 `857ed6079c3b83e5aa5040e0d370a61c9120059061025504e23ea6e814e1f698`, had two false passes. An independent checker found both. Each was reproduced with a new test before the fix.

- **Shared network.** With this PC offline and the sandbox sharing its network, the check printed "network blocked" and passed. It now compares the network identity in `/proc/self/ns/net` outside and inside. If either cannot be read, the command stops with an error.
- **Links.** With `.bashrc` linked to a readable file in the runner folder, the check printed "blocked" and passed. The sandbox could read that file. The check now also probes the real path.

Both new tests fail on that version, exit 1, and pass on the present one.

The independent checker then tested the present version, LF SHA-256 `f48c571e95353ab80b9909ad60da7693efc00901f17cb76d7a6945cbc6ce740d`:

- Both false passes now exit 1.
- A network identity that cannot be read exits 1, inside and outside. The outside case was simulated.
- A sound sandbox exits 0 with this PC online and offline.
- 16 probe tests passed in WSL. The 3 preparation tests passed on Windows.

## Tests

| Command | Where | Result |
|---|---|---|
| `python -B tools/discern/test_practice_render.py -v` | Windows, Python 3.12.10 | 3 of 3 passed, exit 0 |
| `python3 -B tools/discern/test_practice_render.py` | Ubuntu, Python 3.14.4 | 3 of 3 passed, exit 0 |
| `python3 -B tools/discern/test_grader_file_probe.py -v` | Ubuntu, UID 1000, bubblewrap 0.11.1 | 16 of 16 passed in each of three runs, exit 0 |
| `python -B tools/discern/test_grader_file_probe.py` | Windows | 1 passed and 15 skipped, exit 0 |
| Six of the sandbox tests against the original check | Ubuntu | 6 of 6 failed, exit 1 |

The denied cases use real permissions, not mocks. Twelve tests run the whole check through the grader's own sandbox command with an invented home folder. One is a sound sandbox and must pass. One has a folder denied inside and must also pass. Ten plant a fault and must fail: an exposed file, a link to a readable file, an exposed folder, an enter-only folder, a protected path that is absent or denied outside, damaged controls, an open network, a shared network while offline and a refused connection.

One of the six old failures, the sound sandbox, is only a change of wording. The other five show the old check exiting 0 when it should fail. The old copy had its network address changed to one reserved for documentation, and one unused line added so the test could load it. Tests that share this PC's network were left out of that run.

No test contacts an outside address. The sandbox tests use a documentation address with networking cut off, or a listener on this PC. The temporary folders were gone afterwards.

## What remains

- `~/.ssh` does not exist in Ubuntu on this PC. The real check will therefore fail there until that folder exists. The old check called it blocked.
- `~/scbench` has `runner` and `catalog` but no `bin`, `python` or `uv-cache`. Both are git checkouts at the commits the grader pins. The pin check also runs `bin/uv`, so the missing file would stop the real `check` command there.
- The check tests reading. It does not test whether a protected path can be written.
- A file with no permissions reads as "denied file". If the sandbox could write to it, a program could restore the permissions and read it. The independent checker noted this. The present sandbox arguments create no such file at a protected path.
- The check follows paths, not contents. Three leaks would still read as blocked: a hard link to a protected file in a folder the sandbox shows, a link inside a protected folder to a readable file, and a protected file mounted at another path.
- The real `check` command has not run.
- The [task 242 check](../../../task_list/checks/242.json) and its row in the [ledger](../../../task_list/results.jsonl) record the old grader's SHA-256, `314c2287010da788fdb91cbcccbdbf4cec7c4bd826c87cee585317592c342bdc`. They remain true of the old version. They were not edited. The new SHA-256 with LF line endings is `f48c571e95353ab80b9909ad60da7693efc00901f17cb76d7a6945cbc6ce740d`.
- [Practice-workers](practice-workers.md) says the grader matched that old hash. That was true when it ran.

Decision: adopted for the probe only. Real worker isolation remains unproven.

Changed: the reachability check separates readable, denied and missing paths and exits nonzero on any surprise.
Checked: `python3 -B tools/discern/test_grader_file_probe.py -v` in Ubuntu -> 16 of 16 passed, three times.
Left over: run the real check once the grader home is complete. No worker is cleared.
Record: task 258.
