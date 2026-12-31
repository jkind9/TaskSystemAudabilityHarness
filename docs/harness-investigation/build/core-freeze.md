# Name the exact build to compare and ship · core-freeze

**Frozen: `e20cb62a8630bb95b6bfdf3ee9dd46974ada3fb0`.** Every check passed on it. This is the commit to compare with dev and, if the owner agrees later, to ship.

**It does not have everything dev has.** Of dev's 21 later commits, 14 are covered. The other 7 are missing in whole or in part. None of the missing parts changes, deletes or overwrites a user's file. Two of them are worth the owner's attention:

- Dev reminds you that work is uncommitted. This build does not, for an ordinary task.
- Dev lets you allow a copy on purpose, with a reason. This build refuses to close such a task.

**Limit.** The local checks ran on one Windows PC. No model has used this build. Freezing it does not approve installing it.

Request: [queue item](../../../task_list/queue/core-freeze.md) · Task 278 · 31 December 2026

## The frozen build

Only the `harness/` folder is the product. Any later change to it needs a new freeze.

| What | Value |
|---|---|
| Commit | `e20cb62a8630bb95b6bfdf3ee9dd46974ada3fb0` |
| Git tree of the commit | `6878758cba2d67dc130f06589b9496f11ad339bc` |
| Git tree of `harness/` | `fe5be371039a2a252982dbeb1cef6db3c2a14358` |
| SHA-256 of the `harness/` folder | `55c039c2818b828fdab04f050450b87317ce37361a4291876d93fd084b0101e5` |
| SHA-256 of Git's file list for `harness/` | `6429483fb5b3cf8d5cfc2436454b367b028f0d6971eec92d5d2617f7f4e0dbde` |
| Files in `harness/` | 242, each equal to its Git object |
| SHA-256 of the limits, `tools/redesign/gate/rules.json` | `b47322a0ba6cd57549a2a5a6d461c1a55ddef88dc4d88bf34454d362da7c0a6d` |
| Compared with, for the final comparison | `c423e6bfdc340fa17f584050b0f4f4b2425f33fe` |
| Compared with, for missing fixes | dev `90e0bd3f65e5d0b8573f17d85ee03d6bcea5554d` |

The folder hash uses `hashPart` from `tools/redesign/gate/freeze.cjs`. Take it from an export with Git's own line endings, or it will differ:

```sh
git -c core.autocrlf=false archive e20cb62 harness | tar -xf - -C <empty folder>
node -e "console.log(require('./tools/redesign/gate/freeze.cjs').hashPart('<empty folder>/harness'))"
git ls-tree -r e20cb62 -- harness | sha256sum
```

`freeze.cjs write` was not run. It records the inputs of a paid run, and `run-repairs` is still changing those. Run it just before that run.

## Checks

All ran on clean clones of `e20cb62`, with a scratch home and no session variables.

| Check | Command | Result | Exit |
|---|---|---|---:|
| Same files as `candidate` at `afa1141` and as `916ef26` | `git rev-parse <commit>:harness` | One tree id for all three | 0 |
| GitHub, run 52941005212 at `916ef26` | public API, read with `curl` | Ubuntu, macOS and Windows: success, every step | 0 |
| Full harness suite, once, under the lock | `node tools/redesign/run-harness-tests.cjs <clone>` | 546 tests: 543 passed, 0 failed, 3 skipped | 0 |
| Two of the skipped tests, which need the version history | the workflow's version step | 2 of 2 | 0 |
| Optional tests | `node --test optional/tests/*.js` | 32 of 32 | 0 |
| Final comparison | `node tools/redesign/gate/gate.cjs c423e6b e20cb62 --final` | PASS: 13 of 13 behaviours, 3,530 tokens of 3,571 | 0 |
| That comparison's own tests | `node --test` on its three test files | 17 of 17 | 0 |
| Install and validate in a clean scratch home | `install.cjs`, `optional/validate.cjs` | 23 checks pass, and validation changed no file | 0, 0 |
| Claude hooks removed, then Codex hooks file deleted | `optional/validate.cjs` | Both faults were named | 1, 1 |
| Install again, validate, uninstall | the same tools and `uninstall.cjs` | The four earlier user files came back with the same hashes | 0, 0, 0 |
| Repository tools | the workflow's last step | 9 of 9, and the recovery test passed | 0 |

The third skipped test needs links to files, which this Windows account may not make. The real `.claude` and `.codex` settings had the same hashes before and after.

## Dev's later fixes

`git log --oneline e20cb62..90e0bd3 -- harness tools .github` lists 21 commits. The same command with `--full-history` lists no others.

**How each was tested**

- **Dev's own tests.** I ran the 17 dev test files that cover these commits. On dev all 163 tests pass. On the frozen build 95 pass and 68 fail. I read the failures. Most ask for dev's exact wording, or for commands and features this build removed on purpose.
- **New probes.** Where such a difference hid the fix, I wrote a test of the fix alone. Dev passes 13 of 13. The frozen build passes 11 of 13. The two failures are listed below.
- **Dev's eight scripted sessions.** I compared exit codes and allowed or refused writes. 80 of 87 steps agree. Two of the others come from the missing copy exception. One is a new file that the build adds to the open task by itself. Four follow from the build refusing a file that two sessions both claim. With the sharing agreed through `--share`, that session finished and its 5 system checks passed.

| Dev commit | What it fixes | In `e20cb62`? | Evidence | Reason |
|---|---|---|---|---|
| `181b450` | Large Git LFS files read in full | Same fix | Dev's test: 6 of 6 | |
| `1383da2` | Text that only looks like an LFS pointer hid a change | Same fix, stricter | Dev's test: 6 of 6 | It also asks Git which files use LFS. |
| `291c484` | Several features and fixes from the installed copy | **Partly** | See the next table | |
| `4f0fd0d` | PowerShell and more C++ files count as code | Same fix | Dev's test passes | The size limit warns, as the owner chose. |
| `fcb2af7` | Failed checks accepted, plain summaries refused | Same fix | Dev's refusal tests and the probe pass | |
| `c1376fb` | C++ shown as if it had been checked | **Mostly** | Probe passes | It names C++ only. PowerShell and other unmeasured languages get no note. |
| `6825ce0` | Someone else's edits used up a session's free first file | Same fix | Probe and dev's concurrent-edit test pass | |
| `00ca27a` | A state folder that cannot be written changed decisions | Same fix | Probe passes | Dev's test stops at the 800-line rule. |
| `579b709` | Codex commands used `$HOME`, which some shells do not expand | Same result | Probe passes | Commands show a full path. |
| `1948b8b` | Misleading message in the deploy tool | **Missing** | Dev's test fails | The tool still stops safely. It is not in `harness/`. |
| `e9a059c` | No warning for a misspelt path | Same fix | Dev's test passes | |
| `31590fa` | Tests failed on GitHub's machines | Repaired another way | Dev's two tests pass | The build works through linked folders. The `ci-suite` report explains why dev's workaround should stay out. |
| `f639046` | Installation check skipped the first write | Same fix | The check runs it, 23 of 23 | |
| `0dbd7dc` | More forms of failure totals | Same fix | Dev's refusal tests and the probe pass | |
| `ec98d4e` | A test that Stop exits cleanly | Same behaviour | Probe passes | |
| `b54de1d` | Files written by explicit shell commands were not counted | Same fix | Dev's test passes | |
| `2b0af1a` | A lint test fails if its random folder name contains E6 or E7 | **Missing** | A folder named `tmpE6` gives 3 failures here and 0 on dev | Only a test is affected. A rare false failure is possible. |
| `17fc82a` | Deploy tool misses the installed version after some merges | **Missing** | Dev's test fails | The tool stops and changes nothing. It is not in `harness/`. |
| `cfbab6c` | A GitHub step fails when there is nothing to commit | **Missing** | The workflow has no `--allow-empty` | Only a GitHub step could fail. |
| `9862930` | A brief Windows lock error stopped a command | Same fix, more retries | Probe passes | A lasting error is still reported, in other words. |
| `c2eb445` | Task snapshots in a folder that may be read-only, and combined C++ size | **Mostly** | Dev's test and two probes pass | If a snapshot is damaged, `finish` stops with a raw error. See the known limits. If no snapshot can be saved, `begin` refuses, where dev only warns. |

The seven that are missing in whole or in part are `291c484`, `c1376fb`, `c2eb445`, `1948b8b`, `2b0af1a`, `17fc82a` and `cfbab6c`.

A trial merge of the two commits kept dev's version of `1948b8b`, `17fc82a` and `cfbab6c` without a conflict. A normal merge into dev would therefore keep those three. The merge does conflict in the shared `harness/` files.

### What `291c484` contains

| Part | In `e20cb62`? | Evidence | Reason for leaving it out |
|---|---|---|---|
| Another task's files stay out of this finish | Yes | Probe passes, before and after the other task's commit | |
| `.cjs` and `.mjs` count as code | Yes | Dev's test passes | |
| `**/` patterns match whole folder names | Yes | Dev's test passes | |
| Renaming a file is not a new copy | Yes | Probe passes | |
| When to close a task, and what to do when told to stop editing | Yes, in other words | `harness/core/AGENTS.md` | |
| Reminder about uncommitted work, at session start and after `finish` | **No** | Dev's test and the probe fail | It is a message. It saves nothing, and the files stay on disk. `finish --commit` saves the work, and queue items print the commit command. |
| `--copy-ok`, which allows a deliberate copy | **No** | Dev's 6 tests fail | The [standing rules](../../../task_list/queue/RULES.md) say that copies in production code block closure. |
| Count of other files changed, in the record | **No** | Dev's test fails on that line | It is information only. |
| Message when all sessions stop | **No** | 15 of dev's 16 tests fail | It is off by default and sends messages outside the PC. |
| Old stop counters removed after 30 days | **No** | Probe fails | They are tiny files in the harness's own folder. |
| Three report tools in `tools/` | **No** | The files are absent | They are not part of the harness. |

[current-dev](current-dev.md) left the reminder and the message out of the required list, and asked for a separate decision on the copy exception. I found no record that the owner was asked about any of them.

## Known limits

- **An ordinary task ends without a word about uncommitted work.** In the probe `finish` printed nothing about it. I judged this a missing reminder and not a missing protection. The owner may see it differently.
- **A task with a deliberate copy cannot be closed.** This holds even if one copy is in a test file. Copies between two test files pass. The work stays on disk and the task stays open.
- **A damaged snapshot stops `finish` with a raw error.** Deleting `task_list/.baselines/<id>.json` lets it finish. An interrupted `begin` should not cause this, because the snapshot is saved before the task record.
- **One test depends on the folder's length.** In a folder 43 characters longer, the queue text was 2,159 bytes against a limit of 2,154, and the test failed. The suite above ran in a folder with a 75-character path.
- The faults listed in [trim-messages](trim-messages.md), [record-check](record-check.md), [validate-settings](validate-settings.md) and [exclusive-claims](exclusive-claims.md) remain. A shell command such as `sed -i` can still change a claimed file.
- Validation reads files. It does not start Claude Code or Codex.
- The dev comparison ran only on Windows.

## Evidence

Logs and probe scripts are local, in `private/redesign-logs/core-freeze/`. Its `sha256.txt` lists 70 files and has SHA-256 `668077c82e9574b4911f045212e8a6eec5d67e462b14284486f1240783d1b9c2`.

## Decision

**Adopted.** Every check passed on one commit, and each missing dev fix is named with a reason.

Changed: this report. No harness file changed.
Checked: full harness suite on `e20cb62` -> 543 passed, 0 failed, 3 skipped; `gate.cjs c423e6b e20cb62 --final` -> PASS
Left over: the owner may want the commit reminder and the copy exception before shipping. Either one needs a new freeze.
Record: task 278
