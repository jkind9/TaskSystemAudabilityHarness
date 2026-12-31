# Make the smaller build pass its tests on Windows and macOS runners · ci-suite

**All three systems pass on GitHub.** Ubuntu, macOS and Windows passed at `916ef26` on 31 December 2026, run 52941005212. The `harness/` folder there is the same as in `e20cb62`.

There were two causes. First, the build compared the real folder that Git reports with the folder name it was given. The two differ when a project is reached through a link or a Windows short name, as the runners' temp folders are. The build was wrong there. Second, two tests expected a locked folder to stop an administrator. Those tests were wrong.

The first version of the fix made large patches much slower. An independent check found that. `6e80594` removes the cost.

No CI log was read, because logs need a sign-in. The link failures were reproduced on one Windows PC with Node 22.23.5. The two locked folder failures were named by a public CI annotation.

[Request](../../../task_list/queue/ci-suite.md)

Parent `2265e7a707f00e3ef6f00def769388b7495ee756`

Changes `96836f92a762a68afcead72163d5c320c2209521`, `cec50bc3782a5216c82a5967ef5b0624eb834096` (deploy tool) and `6e80594cb426c6ae73c12f97ac146d7f9457bb2e` (patch cost), on `work/ci-suite`

## A real project can meet this fault

It is not only a CI problem. In a project opened through a junction, at the parent:

- A second session could write a file that another session had claimed. The guard allowed it.
- A patch touching two files counted as one, so it passed with no task open.
- A session's write to its own listed file could be refused.
- The size warning ignored the committed length and the `shrinks:` list.
- `close --commit` refused the task's own staged files.

Dev has the same fault. At `90e0bd3`, 13 of 63 tests in five test files fail through the short name and none fail through the real folder. Dev's CI is green because `31590fa` points the temp folder at its real path before the tests run. Candidate forked earlier and never had that step. It should stay out when dev is merged, because it hides the fault.

## Causes

| Where | Cause | State |
|---|---|---|
| `scripts/hooks/task-gate.js` | Git's folder compared with the given path | Fixed |
| `scripts/hooks/file-size-gate.js` | Same | Fixed |
| `tools/dispatch.cjs`, documentation rule | Same | Fixed |
| `task-system/checkpoint.js`, staged files | Same | Fixed |
| `optional/queue-flow.js`, result links | A resolved path used against an unresolved folder | Fixed |
| `tools/deploy-harness.cjs` in the repository's own tools | `realpathSync` does not expand short names | Fixed |
| `tools/install.cjs`, `managedLink` | One side resolved, the other not | Fixed by validate-settings in `27b9d02` |

The three hooks now ask Git for the file's place in its repository, through one small module, `task-system/repository-file.js`. The write hook places the other files of a patch by reading the disk. Two copies of the old lookup were removed.

## Results

Full suite means the workflow's "Harness tests" command with four files at a time, a scratch home and no session variables.

| Check | Temp folder | Exit | Result |
|---|---|---:|---|
| Full suite, parent | Real | 0 | 438 tests, 436 passed, 2 skipped |
| Full suite, parent | Short name | 1 | 23 failed |
| New link tests, before the fix | Real | 1 | All 7 failed |
| Full suite, `96836f9` | Real | 0 | 446 tests, 444 passed, 2 skipped |
| Full suite, `96836f9` | Short name | 0 | 446 tests, 444 passed, 2 skipped |
| Full suite, `6e80594` | Real | 0 | 449 tests, 447 passed, 2 skipped |
| Full suite, `6e80594` | Short name | 0 | 449 tests, 447 passed, 2 skipped |
| Link, hook scope and hook tests, `6e80594` | All three | 0 | 43 passed |
| Full suite, `96836f9` | Junction | 1 | 442 passed, 2 failed, 2 skipped. Both are installer tests. |
| Deploy and bug-watcher tests, before the deploy fix | Short name | 1 | 8 passed, 1 failed |
| Deploy and bug-watcher tests, fixed | All three | 0 | 9 passed |
| Install, validate, uninstall and propagation, merged with candidate `ba61555` | All three | 0 | Passed |

An eighth link test, for the documentation rule, was added later. It failed before that fix and passed after.

The two skipped tests need the harness history bundle. The workflow step that runs them was not run here.

The parent's full suite was not run through the junction. Run alone, `test_install_profile.js` fails the same two tests at the parent through the junction and passes 3 of 3 through the real folder.

An earlier junction run also failed two tests in `test_running_script_edits.js`. They took 7.0 and 7.1 seconds, against about 2 and 1 in the other runs. They passed 3 of 3 alone through the junction and in the next full junction run. The likely cause is the 3 second limit in `running-script.js` on a busy PC. When that limit is hit, the guard allows the write. That was not proved.

The full suite was not repeated through the junction at `6e80594`.

## Independent check

A fresh worker checked the first version of the fix. The lead passed on these results.

- Through a junction or a short name, a second session's write is refused.
- With a short-name temp folder, the suite went from 23 failures to 0.
- A single edit took 162 ms before and 153 ms after.
- The write hook with ten pending files went from 165 to 560 ms.
- A 10-file patch went from about 3.5 to 8.0 seconds. A 30-file patch went from about 11 to 51 seconds.

The hook runs once per file, and each run started Git for every file in the patch. Reproduced here with one run each: 30 files took 8.5 seconds at the parent and 42.1 seconds with the first fix.

## Cost after the second fix

Each time is the median for one whole patch through `dispatch.cjs`, with the two builds taking turns.

| Files | Folders | Runs | Parent | `6e80594` | Change |
|---:|---:|---:|---:|---:|---:|
| 1 | 1 | 7 | 571 ms | 585 ms | +2% |
| 10 | 1 | 7 | 3795 ms | 2878 ms | -24% |
| 10 | 10 | 7 | 2748 ms | 2774 ms | +1% |
| 30 | 1 | 5 | 8606 ms | 8503 ms | -1% |
| 30 | 10 | 5 | 9366 ms | 9303 ms | -1% |

All five are inside the limit of about 10% above the parent. Other work on the PC overlapped some runs. The 24% drop is noise from that, not a gain. The last three runs of that row took 2.7 to 2.9 seconds for both builds.

An earlier set of 5 runs covered the first three rows. It gave 629 and 577 ms, 4527 and 4441 ms, and 2911 and 2793 ms.

## Two differences the checker saw

- **Letter case on Windows.** A write to `SRC/A.PY` is now reported as `src/A.PY`. This is right. Git gives the folder's name as it is on disk, and the file name stays as typed. Claims ignore letter case, so the decision does not change. Five writes gave the same exit codes on both builds.
- **A patch across an outer and a nested repository.** The nested file no longer counts towards the outer repository's second-file rule. This is right. The hook's own rule is that the repository holding a file judges it. Two files inside the nested repository still count there, and a test covers both cases.

## Installer change replaced

This report first proposed a two-line change to `managedLink` in `install.cjs`. It is withdrawn, because it failed two other cases. The fix used instead is `27b9d02`. It compares where each link sits, not what it leads to.

## Windows failed after the merge: two named tests

Run 52816256623 at `c1509e5` passed on macOS and Ubuntu and failed on Windows. `fcaa738` made the workflow print failing test names as public annotations. Run 52821509088 then named exactly two, both in `test_lean_nospawn.js`:

- "a folder the sandbox will not let us read is skipped and reported, not fatal"
- "an unreadable folder stops begin and finish only when it hides a tracked or listed file"

**Cause.** The tests were wrong, not the build. They locked a folder with `icacls`. On the runner the locked folder could still be read, because its account is an administrator. Dev met the same thing and changed its test in `31590fa`. Candidate forked earlier.

**Fix.** `e848532` changes test files only. A small helper, `locked-folder.js`, makes the folder refuse to be read, both by Node and in Git's list of files. The really locked folder is still tested where the account honours the lock, and skipped with a reason where it does not. Production code is the same as at `239d162`.

| Check | Result |
|---|---|
| The four tests on this PC, simulated and really locked | Passed |
| Handling removed for Git's list, and for both routes, in a scratch copy | All four failed |
| Handling removed for the scanner only | The first test failed both ways. The second passed, because it uses Git's list. |
| Lock made to have no effect, as for an administrator | Both simulated tests passed and both real ones were skipped |
| Full suite, short-name temp folder | 537 tests, 534 passed, 3 skipped |

Windows CI passed later, at `41748e6` and at `916ef26`.

**Other tests that depend on refused access.** No other test uses `icacls` or takes away read access. One in `test_queue_integrity.js` ("a begin stopped after writing its record") makes a file read-only with `chmod`. It was not among the failures on the Windows runner. It should fail for root on Linux, for example in a Docker container, because root ignores that setting. That was not tested.

A separate fault was seen by reading. `install.cjs` makes hard links, and Windows cannot make them between drives. An install from a checkout on D: into a home on C: should fail. Dev has the same line. This was not tested.

## Decision

**Adopted.** The link fixes are merged in candidate, and all three systems pass.
