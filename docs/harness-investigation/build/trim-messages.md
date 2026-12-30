# Trim the messages so the build passes the reading limit · trim-messages

**The build now passes the final gate. Its text to read is 3,507 tokens, 59% of old dev's 5,952.** The limit is 3,571. The trimming changed no rule and no refusal. The third commit adds refusals and rewrites the "NOT COMMITTED" message.

**Limit.** 54 of the 113 tokens saved appear only in projects that do not ignore `task_list/.ids/`, as in the gate's test project. Without that change the total would be about 3,561, which still passes. No model has read the new text. Everything ran on Windows.

The gate counts characters divided by four. It counts `harness/core/AGENTS.md`, the queue guide (none in this build) and what 27 commands print. It counts nothing else.

| Counted text | Before | After |
|---|---:|---:|
| Working rules, `core/AGENTS.md` | 1,095 | 1,095 |
| `queue --help` | 978 | 957 |
| `next`, two calls | 164 | 144 |
| `finish` without `--commit`, two calls | 368 | 296 |
| The other 22 commands | 1,015 | 1,015 |
| **Total** | **3,620** | **3,507** |

## What changed

| Where | Before | After | Tokens |
|---|---|---|---:|
| Commit command from `finish` | `git add -- <all files>; git commit -qm "<message>" -- <all files>` | `git add -- <new files>; git commit -qm "<message>" -- <all files>`. With no new file, the `git add` part is gone. | 18 |
| "Also changed on the board, not by this finish" | Also listed `task_list/.ids/...` | Those files are not listed. The sentence is the same. | 54 |
| `next` and `next --brief`, for an item with no explanation of its own | `## In plain English`, the goal, then `Goal:` and the same goal again | `Goal:` and the goal. A separate explanation is still shown. | 20 |
| `queue --help` | `task.js queue --help     (show the commands)` | Removed. It described the text being read. `core/AGENTS.md` still names the command. | 13 |
| `queue --help` | `queue note <stage> [<update>] [--replace <old text> \| --append]` and `queue note <stage> --archive` | `queue note <stage> [<update> [--replace <old text> \| --append] \| --archive]` | 9 |

- **The commit still names every file it saves.** Git needs `git add` only for a file it has never seen. `git commit -- <files>` saves changes, deletions and renames by itself.
- **The new command also ends a known fault.** After `git rm`, `git mv` or a record that was only staged, the old command stopped with "did not match any files" and saved nothing. [exclusive-claims](exclusive-claims.md) lists this as a limit.
- **The `.ids/` files are the tool's own state**, such as claim markers. `finish` called them another task's work, which was untrue. The journal was already left out for the same reason.
- `finish --commit` was already the main advice. The line that `begin` prints includes it. I did not replace the printed Git command with a task command, because the adopt rule asks for a command that names the files.
- I did not count shorter task paths as a saving. The gate's path is 37 characters longer than an installed one.

## The `finish --commit` fault

**Corrected after a fresh check.** An earlier version of this section said three things that were wrong: that a letter-case rename is always refused, that `git rm --cached` was "Saved", and that the failure message gives the reason. The next section repairs all three.

**Fixed in `3229cf1`, a separate commit.** After `git rm` or `git mv`, `finish --commit` committed nothing. It ran `git add -A` on every file, and Git refuses a name that is no longer in its index or on disk. It now adds only files Git does not track, as the printed command does. The commit saves the rest. The older build had the same fault.

Each case had a second session's changed and renamed files staged beside it, one of them named `a/my i.js` next to `a/my [id].js`. They stayed staged and uncommitted in every case, before and after.

| What happened to the claimed file | `b3c536e` | `3229cf1` |
|---|---|---|
| `git rm` | Not committed | Saved |
| `git mv` | Not committed | Saved, both names |
| The task's own record was only staged | Not committed | Saved |
| Deleted on disk, without Git | Saved | Saved |
| Renamed on disk, without Git | Saved | Saved, both names |
| Staged, then changed again | Saved, last text | Saved, last text |
| `git rm --cached`, then edited on disk | Tracked again, wrongly | Tracked again, wrongly |
| Staged as new, then removed | Rest saved | Rest saved |
| `git mv` that changes only letter case | Not committed | Not committed. With an edit as well: "Committed", but the rename was left out without a word |

- After "staged as new, then removed", the staged entry stays in Git's index. The file is not in the commit. A later plain `git commit` would add it. This is older behaviour.
- The failure message was unchanged. My test used a lock file, and there it gave the reason. With `core.autocrlf=true` and a failing hook, name or signature it showed only a line-ending warning.
- **A file unstaged between `finish` and the printed command:** the command stopped with exit 1 and "pathspec 'a/new [id].js' did not match any file(s) known to git". It committed nothing. No code was added for it.
- A link whose target is missing is still added, as before. This PC does not allow test links, so that is untested.

| Check on `3229cf1` | Result | Exit |
|---|---|---:|
| All tests in `test_finish_scope.js`, 3 of them new | 12 of 12 passed | 0 |
| The same file on `b3c536e` | 2 failed, 10 passed. The third new test guards the message, so it passes on both | 1 |
| Twelve focused test files | 165 tests: 164 passed, 0 failed, 1 skipped | 0 |
| Full suite, under the lock | 511 tests: 508 passed, 0 failed, 3 skipped | 0 |
| Optional tests | 32 of 32 passed | 0 |
| `two-sessions.cjs` in Bash and PowerShell | PASS in both | 0 |
| `commit-cases.cjs` | 9 of 10 as wanted. The other is the letter case rename | 1 |
| `gate.cjs c423e6b 3229cf1 --final --repo private/trim-build` | PASS at 3,507 tokens, 13 of 13 behaviours | 0 |
| `gate.cjs b3c536e 3229cf1 --repo private/trim-build` | PASS | 0 |

## Work left unsaved without a word

**Repaired in `56d2727`.** A fresh check of `3229cf1` found that `finish --commit` could say "Committed" while some of the task's work was not in the commit. Most of these faults are older than this item.

After the commit, `finish` now asks Git what is still unsaved among the task's own files, staged or not. It names them on a `NOT SAVED:` line with one next step. Without that line, and without a "Git ignores" line, nothing Git can see is left. Another task's files are never named there.

| Case | `3229cf1` | `56d2727` |
|---|---|---|
| `git rm` of a file `.gitignore` now matches | "Committed", deletion left out | Saved |
| `git rm --cached`, file unedited or now ignored | "Committed", removal left out | Named |
| `git rm --cached`, then edited | Tracked again | Not tracked again. Named |
| `git mv Foo.js foo.js` | Nothing committed | The task's other files saved, the rename named |
| The same, then edited | "Committed", rename left out | Edit saved under the old name, the rename named |
| A listed new file that Git ignores | "Committed", file left out | Named, with `git add -f` |
| A new file staged and then removed | Staged entry left | Named |
| A file in a nested repository | "Committed", file left out | Named |
| A file that a commit hook changed | "Committed", change left out | Named |

**Why a letter-case rename is named and not saved.** On Windows Git cannot commit it by name. Only a plain `git commit` saves it, and that also takes whatever another session has staged. The message says so.

**Other repairs**

- **The reason for a failure.** Git's `warning:` and `hint:` lines are skipped. If nothing else is left, it says Git gave no reason and that a hook may have stopped it. The command to run next follows, with the files.
- **Refused before the task closes:** an empty message, no name to commit under, a merge or cherry-pick that is not finished, a result outside the repository, and Git that cannot start.
- **Many files.** Names now go to Git on its standard input. 600 long names are saved. If Git cannot start later on, it says `NOT COMMITTED`. This needs Git 2.25 or later, as `close --commit` already does.
- **The printed command.** `-d.js` is printed as `./-d.js`. A name with both `'` and `$` is left out of the command and named. Git Bash cuts a command after about 8,180 characters, so above 8,000 it says to commit in parts. Before, 200 long names failed in Bash. In PowerShell they worked, and now they also need parts.
- **`--commit` on a task without a queue item** commits in the same way. Before, it did nothing and said nothing.
- **Nothing to name.** If Git ignores the board and no listed file changed, `3229cf1` ran a commit without names. That commits everything staged, whoever staged it. Now nothing is committed and it says so.

`finish-commit.js` grew by 57 lines, to 175.

| Check on `56d2727` | Result | Exit |
|---|---|---:|
| New `test_finish_unsaved.js` | 23 of 23 passed | 0 |
| The same tests on `3229cf1`, before the nested repository case was added | 21 of 22 failed. The other checks that no line appears when nothing is left | 1 |
| Sixteen focused test files | 224 tests: 223 passed, 0 failed, 1 skipped | 0 |
| Full suite, under the lock | 534 tests: 531 passed, 0 failed, 3 skipped | 0 |
| Optional tests | 32 of 32 passed | 0 |
| `two-sessions.cjs` in Bash and PowerShell | PASS in both | 0 |
| Copies of the fresh checker's scripts | In all 18 mixes of `matrix2.cjs` the other session's files stayed staged and none was committed | 0 |
| `gate.cjs c423e6b 56d2727 --final --repo private/trim-build` | PASS at 3,507 tokens, 13 of 13 behaviours | 0 |

One expectation in `test_finish_scope.js` changed. The failure message now says "The task is closed" and gives the command, so the test asks for both.

**Known limits, without code**

- An edit to a file marked `skip-worktree` is not saved and not named. Git is told to hide it, so `git status` does not show it. The record does list the file.
- A listed folder or pattern can hold files Git ignores. Only files listed by name are looked up. Naming every cache file under `src/` would bury the rest.
- A file under a listed name that was already changed when the task began can be named too. It is unsaved, but it may not be this task's work.
- Without `--commit`, the printed command still fails during a merge. Git says why. The task is closed by then, because no commit was asked of `finish`.
- A failing hook can only be found by committing, so the task is closed when that happens.
- When a listed file becomes a folder of the same name, the deletion is saved, but "Left out" still names the old file.

## Checks on the first commit

| Check | Result | Exit |
|---|---|---:|
| `gate.cjs c423e6b 41748e6 --final` | STOP at 3,620 tokens, 61% | 1 |
| `gate.cjs c423e6b b3c536e --final --repo private/trim-build` | PASS at 3,507 tokens, 13 of 13 behaviours | 0 |
| `gate.cjs 41748e6 b3c536e --repo private/trim-build` | PASS | 0 |
| Nine focused test files | 109 of 109 passed | 0 |
| The four changed test files on the code of `41748e6` | 7 failed, 62 passed. The 7 are the new or changed tests | 1 |
| `run-harness-tests.cjs private/trim-build`, under the lock | 508 tests: 505 passed, 0 failed, 3 skipped. The runner does not name skips | 0 |
| `node --test optional/tests/*.js` | 32 of 32 passed | 0 |
| `two-sessions.cjs`, printed command run as printed in Bash and in PowerShell | PASS in both | 0 |
| The same on `41748e6` | FAIL in both, nothing of session A's saved | 1 |

In the two-session check, each session changed, added, deleted and renamed files, some with a space in the name. Session A also ran `git rm`. Session B had staged its work. A's commit held only A's files and its board files. B's five changes stayed staged.

One old test was changed because the behaviour changed. `test_lean_flow.js` expected a changed, already tracked file in `git add`. It now expects that file only in `git commit`. The other three changed test files gained cases.

## Limits

- If a file is staged when `finish` runs and unstaged before the printed command runs, the commit stops with an error, as tested above. The old command would have added it again.
- When the printed command ends in `; ... next`, a failed commit still ends with exit 0. This is older behaviour.
- The gate's scenario never prints most refusals. The trimming changed no code that writes one.

## Evidence

Request: [queue item](../../../task_list/queue/trim-messages.md) · Task 267 · Before `41748e6` · Trim `b3c536e984cef42195d7994ce2f1c39b77d26a05` · Second commit `3229cf14ec06e74e4e01f339caf621be65accb7b` · Final commit `56d27277b8b877c9707de75dcba8f715c6b275b8` · All on `work/trim-messages` in `private/trim-build`

Logs and the three scripts are in `private/redesign-logs/trim-messages/`.

| Log | SHA-256 |
|---|---|
| `commit-after.log` | `90c753127b7cdf4bdf7229e0eb63ea1d77def98da0b80c4f5ce9bee26c4fb1e8` |
| `commit-before.log` | `a6bf21c2c8aec09f95f637d8bacf084ce6a683e2f2ce7e09d7dd6efa0f52148d` |
| `commit-cases.cjs` | `10cc344a9c4427007f3579423699f111b042f6fe81515d4a10892bf5d447c58c` |
| `commit-focused.log` | `cc86aace8ade2e8802e9cf6ebb8f5f374d59dc294b8bbc50c735c6dce269e1fc` |
| `commit-gate-step.log` | `9e8c19c5cb1f3294ab59d0505893c4a6ea00b71c2438d93f83ab88bb35060a40` |
| `commit-gate.log` | `032333c35e62024eb39769ce391c1155b63880d15fa5e7f2469de281ce7812c8` |
| `commit-optional.log` | `056c4f2053ce61f53f575d21c1201489996f3e985a9d1d9afbe0156150aaf94b` |
| `commit-suite.log` | `980820e84e8244768570ff3c88a91b05d1570490369443f36cb91852889eb3df` |
| `commit-tests-b3c536e.log` | `6a9276d6113855a0461c42b47de1e0d3e4af58618c16be7b6a43dcbe790d5460` |
| `commit-tests.log` | `ac6c57ca29fccfb17d1dabd7dc7b67dd4bfdbb26f816c1880dc929ec3b1d1e3c` |
| `commit-two-Bash.log` | `f67634b05678d95d3fb86ef5405920552ae50f3b79d322eea4813c29ca33b393` |
| `commit-two-PowerShell.log` | `08d4d03d639ea534b7bc8c14c035df2e16ce15c80777c28e4b40718c45efcbc7` |
| `focused.log` | `a0b3d30b771e0659c2b6d7dd357580737cc642669b25ea9c2df78b5e1672c53e` |
| `gate-step.log` | `036a67877e2aa1f0668ec70c1a06a77f5dd68e89965c5b5769461ff6f32ddda0` |
| `gate.log` | `78446abb3952f493ef5eaf581d1f918f1e942df5fe98fbec65d0f02409332a1c` |
| `optional.log` | `807dddf3985942e7f67aa5a17f892fdfbe7b7354725ec103ca295a2ab27a1df9` |
| `parent.log` | `f2981893b6e97744b36bd1087313e6776300ae3dce36964f83f7a364a107190f` |
| `suite.log` | `e95d44fc8dc9fbe836efb5413f1e410ee68970b1346a153b81776be7a4e715f8` |
| `table.cjs` | `2012ac16563cec82fb99971c01641cc5d0ca86a11ce048f36e5e286d27bf2524` |
| `two-Bash.log` | `f67634b05678d95d3fb86ef5405920552ae50f3b79d322eea4813c29ca33b393` |
| `two-PowerShell.log` | `08d4d03d639ea534b7bc8c14c035df2e16ce15c80777c28e4b40718c45efcbc7` |
| `two-old-Bash.log` | `bb8ebea6320ebedfd5312aa7f3a60b18bf51f7101d370f29a938f3f2ee0a0697` |
| `two-old-PowerShell.log` | `d32182a2e5621c146cbb2b1a1bf4f7e2a586b561aeb74f22c2865ef9ecbd6379` |
| `two-sessions.cjs` | `e46ff8e96f1f9384275eb292fa29cf1f0adf300f9f61039dd3b1e0f04bf3403a` |
| `unsaved-case.log` | `95f95e64f8a060b04bd68c284966bcaf1e0f340f89eae4586415b0161bd2e5fd` |
| `unsaved-focused.log` | `a27212edf6c605619ccf4b1f35adcdb899a29d48d73ffd19e0b5fe463f997602` |
| `unsaved-gate-step.log` | `9d485c5791bc7d3ab406f48f59a23857d1795eff5a7b14c6b9b4e2036e98b56b` |
| `unsaved-gate.log` | `40b2bccb97f6a865d95a514b2c50ab08d73933165fba530e52cfb9acaf2cd88d` |
| `unsaved-matrix2.log` | `aec5fbd2d5131285880ff31ca2a4055244198567e3ea1794cd974591b1b44660` |
| `unsaved-more2.log` | `3929e924a49b038bf3e8027d23ba055a04c3405aed36ea549572492051c0f1a6` |
| `unsaved-optional.log` | `b26694f5ccd0bcaf92c7cc4b81f7a058023766c3ff2d36892c16212aa42ecce4` |
| `unsaved-suite.log` | `e87dcdc7454e84573a35398a2d396e5dab0bd0c27f23b8226426cc03c36b4b8f` |
| `unsaved-tests-3229cf1.log` | `921bdcb457075a814fbce66f985dc6d345d8cefb9f1d4ccb57008a2080a6c380` |
| `unsaved-two-Bash.log` | `f67634b05678d95d3fb86ef5405920552ae50f3b79d322eea4813c29ca33b393` |
| `unsaved-two-PowerShell.log` | `08d4d03d639ea534b7bc8c14c035df2e16ce15c80777c28e4b40718c45efcbc7` |

Files that start with `commit-` belong to the second commit, and those that start with `unsaved-` to the third.

## Decision

**Adopted.** A fresh checker tested the joined build `e20cb62` and advised the freeze. Its harness files are now in `candidate` at `a851484`. It found no fault likely in ordinary use. These rare ones remain:

- **Silent, and older than this change:** a claimed file is replaced by a folder of the same name, and another session has staged a file inside it. That file is committed too.
- **A false `NOT SAVED`:** a commit hook reformats and stages a file again. The commit is right, but the line appears. A plain `git commit` after it would undo the reformatting.
- **`NOT SAVED` can name another session's file** if that file lies inside a folder you claimed later and its own session never committed it.
- Edits to a file marked `skip-worktree` are not saved and not named.
- A failing hook, signing step or lock still leaves the task closed. `finish` says so and prints the command.

The old code could take another session's staged file when it had no names to commit. On Windows Git refused that first. Dev has no `--commit`, so it does not have this fault.

Changed: the printed commit command, two help lines, repeated goals in `next`, the tool's own files in the output of `finish`, what `finish --commit` can save, and what it says when it cannot.
Checked: an independent check of `e20cb62` -> 543 passed, 0 failed, 3 skipped; the final gate passes at 3,530 of 3,571 tokens
Left over: the known limits above.
Record: task 267.
