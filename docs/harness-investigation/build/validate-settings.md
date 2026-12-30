# Make validation fail when a client is not connected to the harness · validate-settings

Validation now exits 1 and names what is missing when either client is not connected. The 12 faults planted at first all passed validation on the parent and fail it on the change. An independent check then found four more faults. All four are fixed, and a second independent check confirmed it. A fresh home still passes, and so does a home with the user's own hooks and settings.

This was measured on one Windows PC with Node 22.23.5. It has not run on Linux or macOS. Validation reads the installed files and does not start Claude Code or Codex. It cannot tell whether Codex trusts the hooks or has them switched on.

[Request](../../../task_list/queue/validate-settings.md) · [How the gap was found](fix-validate.md)

Parent `ae7f7e91f3ad2175b196760a9d511139e908740f`

First change `0a78e2e1ae2896ba7bb0c58fd86fd2111e9f3317`, which the independent check examined

Second change `c5ac69c8e0c1ee6e334f3b0956a08919d61ba570` with the fixes for its findings.

Third change `31c0fd1b5cf27c19be4145469ed1663552a5c767` says in `harness/README.md` to install before validating

Fourth change `27b9d0285d948652a66be227c0edfb63222228b4` lets the installer recognise folders named through a link

Fifth change `d6acfec6fa335f24d3f3c820fae9093161018b6f` points the main README at the scratch home steps

All five are on local branch `work/validate-settings`. The second independent check covered everything up to the fourth.

Join `d241302e480da61696bb7a9c26dc02ca3086414e` on local branch `work/join` merges them into candidate `ba61555d9e49860861e674de2af4c405d170f383`. That join is part of the approved build `239d16279e6b8e74c2b09e3d023d6e0301d43753`, which candidate merged at `363c7edd63a9c36a676177ed3bf613bb02f6d0fb`.

## Folders named through a link

The ci-suite worker found this fault, and the fix is here because this item holds `tools/install.cjs`. A folder can have two names when a junction (Windows) or a link (macOS `/var`) leads to it. The installer compared names, so it took its own old links for someone else's and left them in place. Through a junction, 9 of the 11 existing install and uninstall tests passed before the fix and all 11 pass after it.

The line ci-suite proposed compared the folders the links lead to. It cured the reported case but got two others wrong, so the fix compares where each linked folder sits.

| New test | Before | Proposed line | This fix |
|---|---|---|---|
| An old harness link named through another link is retired | fail | pass | pass |
| The same, when the folder it named is gone | fail | fail | pass |
| A personal link stays, even if the old harness linked to the same folder | pass | fail | pass |
| A second install that names the home through a link still restores the first backup | fail | fail | pass |

The last row was the most serious. The installer compared the recorded home by name in four places in `install.cjs`. After a second install under the other name, uninstall did not bring back the user's own `CLAUDE.md`. All four places now compare real paths. `install-version.cjs` has no such comparison. `uninstall.cjs` has one, and it refuses to run when the home is given under its other name. That is safe, and running it without a home works, so it was left alone.

Through a junction, two of the validation tests still fail on this branch alone. The cause is the write gate, which ci-suite repairs on `work/ci-suite`. In a scratch clone that joined this work with `cec50bc`, all 19 install, uninstall, link and validation tests passed through the junction. The two branches merged without a conflict.

## Second independent check

A fresh worker examined `27b9d02`. The four faults from the first check are closed. Every home file kept its hash through passing and failing runs. Installs were identical to the parent. The optional tests passed 32 of 32. The installer and uninstall tests gave 15 passed and 2 skipped.

It followed the main README. The install, update and uninstall steps work. Its "isolated setup" link did not explain how to install into a scratch home, which `harness/README.md` does. The fifth change adds a link there.

It also found gaps in uninstall. The serious case is an upgrade from dev `90e0bd3` by a user who has their own output styles. Not every file came back to its place. No file was deleted, and the files not returned stay in `.agents/harness-backups`. [uninstall-restore](../../../task_list/queue/uninstall-restore.md) holds these gaps, so they are not fixed here.

## Planted faults

Each fault was planted in a fresh install of the copy under test.

| Fault | Parent exit | Change exit |
|---|---:|---:|
| Hooks removed from `.claude/settings.json` | 0 | 1 |
| One Claude hook event removed | 0 | 1 |
| Claude hook commands point at another folder | 0 | 1 |
| Claude hooks switched off with `disableAllHooks` | 0 | 1 |
| `ECC_TASK_FLOW` removed from the Claude settings | 0 | 1 |
| `.codex/hooks.json` deleted | 0 | 1 |
| One Codex hook event removed | 0 | 1 |
| Codex hook commands point at another folder | 0 | 1 |
| `project_doc_max_bytes` missing from `config.toml` | 0 | 1 |
| `project_doc_max_bytes` placed inside a table | 0 | 1 |
| `.codex/AGENTS.md` altered | 0 | 1 |
| `.claude/CLAUDE.md` deleted | 0 | 1 |

On the change, every failure message named the missing part. A second run failed the same way, so the first run had not repaired anything.

## Independent check of the first change

A fresh worker confirmed the stated requirement. The three gaps it had found in fix-validate now made validation exit 1. It saw no false alarm on a user's own hooks or settings. Installs were byte-identical to the parent, uninstall was complete and all 30 optional tests passed. It also found the faults below. Each was reproduced on `0a78e2e` with a test that failed before the fix.

| Finding on `0a78e2e` | Now |
|---|---|
| Validation rewrote both clients' live instructions while it ran. When a late check failed, this machine's notes stayed missing. | The scratch installs run from a temporary copy of the harness, and validation no longer calls `render()`. |
| Without an install record it exited 0 and reported a pass. | It exits 1, says no home was checked and names the installer. |
| A damaged install record gave a raw JSON error. | It exits 1 with one sentence naming the file. |
| A harness hook listed twice exited 0. | It exits 1 and names the event. |

**Nothing in the home changes.** A script hashed all 6 files in a home with a notes file before, during and after two runs. On `0a78e2e` both instruction files changed during each run, and both were still wrong after the failing one. On the second change nothing differed in 690 readings of a passing run and 790 readings of a failing run. The failing run was forced by breaking the "Unsupported patches" check.

**A hook listed twice.** Codex runs it twice. Its [guide](https://learn.chatgpt.com/docs/hooks) says so, and its source has a test that keeps duplicates. Claude's [guide](https://code.claude.com/docs/en/hooks) promises a single run only for copies in separate settings files. It does not cover a copy in the same file, so both clients fail here. An entry for a second harness copy also counts, because that is a different command. No live client was run to test this.

Two further findings were left alone.

- Windows line endings in the installed `CLAUDE.md` make validation exit 1. The bytes differ from what the installer writes.
- A user's own hook in `.codex/hooks.json` is erased when `render()` runs, because that file is linked to the harness copy. Validation no longer triggers this. [codex-own-hooks](../../../task_list/queue/codex-own-hooks.md) covers the rest.

## What changed

- **One list.** `tools/render.cjs` now holds the hook list and the Codex document limit. The installer and the check both read them there. `tools/install.cjs` changed only to use the shared limit. The parent and the first change wrote the same bytes to all five installed files compared.
- **Extra settings.** The check looks for each harness hook and ignores hooks the user added beside them. It accepts a document limit above the installer's.
- **Order.** The installed home is now checked first. A disconnected client therefore fails within the first second and not after the other checks.

## Validation repaired what it checked

The repair is deliberate for sessions. `render()` restores altered instructions at each session start, and its comment says so. It was wrong for validation. Validation called `render()` first and then compared the files, so the comparison could not fail. The first change read the files before `render()`. The second does not call it at all.

Validation also did harm of its own. Its scratch installs rewrote the shared instructions without this machine's notes. On the parent, a home with a notes file lost those notes from both installed instruction files after a passing run. The next session start would have put them back. The first change rendered again at the end, which still left a gap during the run. The second runs those installs elsewhere. A test compares the hash and write time of every file.

## Checks on the final commit

These ran on `27b9d02`. All but the version tests ran again on the join, with the same counts and exits.

| Check | Exit | Result |
|---|---:|---|
| Install, validate, uninstall in a clean clone, home with earlier settings | 0, 0, 0 | 23 checks. All 20 earlier entries came back, and the 11 files have the same hashes. |
| Validate piped as CI does it | 0 | |
| Harness suite | 0 | 414 tests, 412 passed, 0 failed, 2 skipped |
| Optional tests | 0 | 32 passed, 4 of them new |
| Version tests in a clone of the history bundle | 0 | 2 passed. These are the suite's 2 skips. |

The live `.claude`, `.codex` and `.agents` listings, link targets and settings hashes were the same before and after.

## Limits

- Validation now needs an install. CI installs first. No test or CI step was found that validates an uninstalled copy. `harness/README.md` now says to install first.
- Uninstall does not yet return every user file after an upgrade from dev. The second independent check above has the details.
- The installer also stops on a damaged install record. The message therefore names no remedy.
- The installer replaces the user's own Claude hooks. They return on uninstall. The user must add them again to keep them beside the harness. That was so before.
- After an edit to `core/AGENTS.md`, validation fails until `node tools/render.cjs` or the next session start updates the installed files.
- The main README now names `optional/validate.cjs`. The published `main` still uses `tools/validate.cjs`, so the README says that too.

<details>
<summary>Commands and private evidence</summary>

`HOME`, `USERPROFILE`, `TMP` and `TEMP` pointed at scratch folders for every install, validate and uninstall.

```sh
# In harness/ of the copy
node --test optional/tests/*.js
# In the research checkout
node tools/redesign/run-harness-tests.cjs private/fix-validate-build
```

The faults are listed in `harness/optional/tests/test_validate_install.js`. Scripts and logs are kept locally in `private/validate-settings`. `vs-matrix.cjs` plants the same faults in any copy, and `vs-matrix.txt` holds its output. `vs-during.cjs` takes the readings of the home during a run.

</details>

## On the merged candidate

Before the merge commit, the merged tree gave 502 suite tests with 499 passed, 0 failed and 3 skipped. The optional tests passed 32 of 32. Both exited 0.

**Decision: adopted.** Each part of the rule is met on the one PC tested.

Changed: validation reads the installed settings first and names each missing connection.
Checked: `node --test optional/tests/*.js` -> exit 0, 32 passed
Left over: the uninstall gaps in uninstall-restore, and a Linux and macOS run.
Record: task 260
