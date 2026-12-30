# Make the installation check pass on the smaller build · fix-validate

A clean install of the smaller build now installs, validates and uninstalls for both clients. The check was out of date in three places. No fault was found in the build. Only `harness/optional/validate.cjs` changed.

Validation still misses some damage to an installed home. It passes when the hooks are removed from `.claude/settings.json`, when `.codex/hooks.json` is deleted, or when `project_doc_max_bytes` is gone from `config.toml`. The parent has the same gap. [validate-settings](../../../task_list/queue/validate-settings.md) covers it, and core-freeze waits for that item.

This was measured on one Windows PC with Node 22.23.5. The change has not run on Linux or macOS. CI is red on Windows and macOS at `2265e7a` in the earlier step "Harness tests", so CI cannot reach the installation check there. That is a separate fault. Its cause is not known because the logs need a sign-in.

[Request](../../../task_list/queue/fix-validate.md) · [Earlier install checks](fix-install-guide.md) · [Client command requirement](current-dev.md)

Parent `2265e7a707f00e3ef6f00def769388b7495ee756`

Change `9dfb49b2889b6029e6a81a34e6ed3f4fb907173c` on `work/fix-validate`

Merged into candidate as `4b5e9a3d5a559ef5b8a904f83a7b5e7b6e8433d3`

## Each failure and its cause

| Seen at | Failure | Cause | Decision |
|---|---|---|---|
| `019c080`, `2265e7a` | Second write returned 0, check expected 2 | Since `b87945c` the gate counts the files a session sent through it. The check wrote `first.js` straight to disk, so `second.js` was the first counted write. | Check out of date. It now sends the first write through the gate and expects it to be allowed. |
| `2265e7a`, once the first was fixed | Refusal texts differed | Since `b1bdf25` Codex messages name the task program by its full path. [current-dev.md](current-dev.md) asks for this. | Check out of date. It now expects that path for Codex and compares the rest word for word. |
| `2f06f5c`, and `2265e7a` once the first two were fixed | `Cannot read properties of undefined (reading 'hookEventName')` | Since `c9ce861` a file that does not exist yet joins the session's one open task. The check used a missing `third.js`, so the write was allowed. | Check out of date. `third.js` now exists first and is refused. |

The three build changes each came with their own tests in the suite, and those tests pass.

One weak spot in the check was also closed. Codex refusals exit 0, so the check could not see a refused Codex write where it expected an allowed one. It now reads the reply as well.

## Results

| Check | Exit | Result |
|---|---:|---|
| Validate at `2f06f5c`, `019c080` and `2265e7a` | 1 each | The failures above |
| Install, clean clone of the change, home with earlier settings | 0 | Both clients linked to the clone |
| Registered hook command from each client's own settings file | 0, 2 and 0, 0 | First write allowed and second refused. Codex sends its refusal as JSON with exit 0. |
| Validate | 0 | 23 checks |
| Validate piped as CI does it | 0 | |
| Uninstall | 0 | All 20 earlier entries came back. The 11 files have the same hashes. |
| Harness suite | 0 | 410 tests, 408 passed, 0 failed, 2 skipped |
| Optional tests | 0 | 28 passed |
| Version tests in a clone of the history bundle, as CI does it | 0 | 2 passed. These are the suite's 2 skips. |

The first suite run exited 1 with 1 failure in `test_instruction_load.js`. The copy still held an install record for the scratch home. That test reads the current user's home and not the recorded one, so it compared the live instructions with this copy. After `tools/uninstall.cjs` the full suite passed. CI tests before it installs, so it does not meet this.

The earlier home held settings, instructions, scripts, a skill, rules and an agent for Claude, or their Codex equivalents. The live `.claude`, `.codex` and `.agents` folders were listed before and after with link targets and settings hashes. The two lists are identical.

## Planted faults

Each fault was put into the installed clone, checked and removed. Validation exited 0 before the first and after the last.

| Fault | Exit |
|---|---:|
| The gate frees two files instead of one | 1 |
| The gate adds existing files to the open task | 1 |
| Codex messages keep the `$HOME` path | 1 |
| Codex is refused every write | 1 |
| The stop reminder repeats three times | 1 |
| The installed Codex instructions are replaced by a folder | 1 |

"Codex is refused every write" also failed without the new reply test, at a later check. The reply test makes it fail at the first write, where the fault is.

## Independent check

A fresh worker checked the change. It agreed that the check was out of date and that the build was not at fault. Parent `2265e7a` failed validation there too. The worker planted 17 faults and 13 made validation exit 1. Nine files placed in the home beforehand came back with the same hashes. It also found the gap in installed settings described at the top.

## CI

CI runs the same install, validate and uninstall steps in a scratch home. It pipes validation through `tail`. GitHub runs `shell: bash` as `bash --noprofile --norc -eo pipefail`, which keeps the failure. A failing command piped to `tail` exited 1 that way here, and 0 under plain `bash -e`. The Ubuntu job for `2265e7a` ([run 52775752655](https://github.com/jkind9/TaskSystemAudabilityHarness/actions/runs/52775752655)) did fail at this step. The workflow needs no change. CI does not seed earlier settings, so only the local run shows that they are restored.

## Limits

- The gate does not count a file that a session writes by a route it cannot read, such as a Python script. That follows from `b87945c` and was not tested here.
- A Codex update to a file that does not exist is allowed and listed on the open task. Codex itself decides whether the patch applies.
- No model or live client was run. The registered hook commands were run directly.

Decision: adopted by the lead after the independent check.

<details>
<summary>Commands and private evidence</summary>

`HOME`, `USERPROFILE`, `TMP` and `TEMP` pointed at scratch folders for every install, validate and uninstall. The installer takes its home from `os.homedir()`, which follows `USERPROFILE` on Windows and `HOME` elsewhere.

```sh
# In harness/ of a clone, with the scratch home set
node tools/install.cjs
node optional/validate.cjs
node tools/uninstall.cjs
# In the research checkout, with no install record in the copy
node tools/redesign/run-harness-tests.cjs private/fix-validate-build
# In harness/ of the copy
node --test optional/tests/*.js
```

Scripts and logs are kept locally in `private/fix-validate`. `fv-life.sh` seeds the home and compares it. `fv-plant.sh` plants the faults. `fv-suite.txt` is the failed suite run and `fv-suite2.txt` the passing one.

</details>

Changed: the installation check matches the current write gate and reads Codex replies.
Checked: `node optional/validate.cjs` in a clean clone and home -> exit 0, 23 checks
Left over: validate-settings, a Linux and macOS run of this change, and the red Windows and macOS CI jobs.
Record: task_list/done/256_make_the_installation_check_pass_on_the_smaller_bu.md
