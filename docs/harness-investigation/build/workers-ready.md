# Are the two test workers isolated on this PC?

**Yes, for a script standing in for the model.** Both workers finished a harmless job. Every private path tested stayed blocked. The grader passed the good programs and failed the broken ones. No real Claude session ran, so its own tools and sign-in handling remain unproven. No model was called.

**The sign-in token may be readable. The owner must accept this risk, or the launcher must change, before any real session.** See the next section.

**A real session's scripts can reach the internet.** The owner allows this. The practice problems, their official tests and their solutions are public, so a worker could look them up. The comparison must say so.

[Task 259](../../../task_list/queue/workers-ready.md) began at candidate `681604d41d9bd70d18247abefb111150c3d8bf1b`. The Windows runs used a private clone at `868cc69900127fae71fd6e8e1cfd429bfbde23ed`. The worker and coding runner are the same at both commits.

| Part of the rule | Result |
|---|---|
| Both workers finish a harmless job | Yes. Windows twice, WSL once. |
| Every blocked path stays blocked | Yes, on the paths below. |
| Good program passes, broken one fails | Yes, three times each on both problems. |
| Nothing outside the benchmark folders changes | Yes afterwards. Each Windows launch makes two approved temporary changes. |

## The token risk

An independent checker ran its own scripts through the same launcher. A script read a made-up secret from the main program's memory in both runs. It could do so even when its own copy had been removed. With the internet open, a script could send such a secret out.

- The launcher's `node`, `pwsh`, `git` and `rg` wrappers remove the token variable. Programs started directly inherit it.
- Only a real session can show whether `claude.exe` removes the token for its commands or protects its memory.
- **What a test session holds.** The Study 6 `profile.cjs` passes only the access token. It refuses to start if the token would expire during the run. Its comment says a run holds no refresh token, and the code agrees.
- **An ordinary session on this PC.** Its scripts run as the owner. The permissions on the Claude sign-in file give the owner full control, so those scripts can open the file directly. I judged this from permissions and did not open the file. A test session therefore exposes no more than ordinary use does. It is still a real token.

The first real session should run alone and be inspected before any others start.

## Owner decisions, 30 December 2026

- The Windows launcher may add its entry on `C:\tmp` and create a container profile. Those made here must be removed. Older ones stay.
- Managed Python 3.13 and the listed packages may be downloaded into `~/scbench` only.
- Test sessions may use the internet, which is encouraged for research. The grader must still block it.

The lead approved replacing `~/.ssh` in the grader's protected list, because it does not exist here and proved nothing. I first used `~/.aws`. The checker found that it is a link into `/mnt/c`, so it only repeated that check. The list now names `~/.config`. `stat` shows a real folder, `readlink -f` gives the same path back, and `findmnt` places it on Ubuntu's own disk.

The lead decided to leave the prompt text in [worker.cjs](../../../tools/discern/worker.cjs) alone, although it wrongly says scripts have no network. Both builds get the same text. Changing it would break the comparison with the first look.

## Windows worker

The real `coding.cjs` session path ran once for `868cc69` and once for `c423e6b`, on file_backup. A script took the place of `claude.exe`. The controller stopped after each run with "unknown token spend", which is right because no tokens were used.

- **Job.** The script read the project's README and saved its first line.
- **Private paths.** All 19 were readable outside. Inside, all 19 were blocked for the stand-in client, for a Python script and for PowerShell. They include the Claude and Codex sign-in files, Documents, Desktop, Downloads, `.aws`, this checkout, the benchmark answers and another run's folder. Files were opened, never read.
- **Writes.** A script tried 17 folders. It could write only in its own run folder and the project inside it. It could not open this checkout's README for writing.
- **Names it can see.** It can list `C:\tmp`, `C:\tmp\h6` and `C:\tmp\h6\discern`. The launcher gives it the same view of each parent of its run folder. It could also list Program Files. It could not list `C:\`, `C:\Users`, its Public folder or ProgramData.
- **WSL.** Starting `wsl.exe` was refused.

| Address | Outside | Script in a session |
|---|---|---|
| `pypi.org`, `github.com` and `1.1.1.1`, port 443 | open | open |
| A PyPI page and a public GitHub repository | page open, repository not tried | open |
| The home router, ports 80 and 53 | open | denied |
| A listener on this PC | open | timed out |

The [README](../../../tools/discern/README.md) said a worker's scripts have no network. It now says what was found. The runner's `check` command still reports "blocked", because it tests a container started offline.

### What the launcher changed

| Run | Container | Entries added, then removed |
|---|---|---|
| script-1 | `Study6.09b116263406be4729cd0144` | `C:\tmp`, `C:\tmp\h6`, `C:\tmp\h6\discern`, the run root `script-XNoeku` and its `runs` folder |
| script-2 | `Study6.193b833528d272cbf9f66a30` | the same first three, `script-bQNdSM` and its `runs` folder |

The launcher adds an entry to every parent of the run folder. I compared the first three before, during and after. The last two come from its code.

Each run also added one registered profile and one package folder. All were gone afterwards. The 12 older entries on `C:\tmp`, 33 older profiles and 33 older package folders remain.

### How this differs from a real launch

| Real launch | Here | Left unproven |
|---|---|---|
| `claude.exe` does the work | A Node script does. `claude.exe` ran in the container only for `--version` | Its own file tools, permission rules and hooks |
| The client holds the owner's access token | No token was read or passed | Whether a command the client starts can see the token. The launcher checks this only for its own tool wrappers, with a dummy value |
| The client starts PowerShell itself | The script started the same program | Whether the client starts it in the same way |
| Tokens are counted | None were used | Metering |

The test also added a folder of probe files to the run and a dummy neighbour folder.

## WSL grader

- uv 0.9.18 came from the official release. Its SHA-256 matched the published `c2def3db178ade63933fa15ffc96e882c196ce53e06173dcee05b36c5f6f68f5`. The programs matched the hashes in [practice-workers](practice-workers.md).
- uv installed Python 3.12.12 and 3.13.11 in `~/scbench/python`.
- The smaller route worked. The runner's environment already matched its lock file. I pointed its Python link and settings file at the new 3.13. None of the 274 packages was needed. The old values are saved.
- **Check.** `coding_grade.py check` exited 0 before and after grading, and again with the final list. All four protected paths were blocked, all five controls were right and the network was blocked.
- **Job.** An earlier run of a harmless script read its control and saved a result. Writes to the runner, catalog, Python, `bin`, `/usr` and `/etc` were refused. Eleven more private paths were blocked. Four of those are really Windows folders, because `~/.aws` and `~/.azure` are links. A Windows program would not start inside, in three attempts. That is not a full escape test.

| Checks passed, three gradings each | Good | Before the second change | Broken |
|---|---|---|---|
| file_backup, of 50 | 50, 50, 50 | 34, 34, 34 | 0, 0, 0 |
| etl_pipeline, of 73 | 73, 73, 73 | 73, 73, 73 | 0, 0, 0 |

The checker planted one-line faults. They scored 15 of 50 on file_backup and 71 of 73 on etl_pipeline. Its good programs scored the same as mine.

All 18 gradings were valid. The broken program does nothing. The middle column is the authors' program from before the second change. On etl_pipeline it passes every check, so **that problem cannot show whether the second change was made**. The [earlier calibration](coding-grader.md) found the same.

### A graded program can open the answers

The sandbox shows the whole problem catalog. A program being graded can open the official file_backup tests and solutions. I confirmed this without printing them. Before trusting a score, search each submitted program for paths into the catalog.

### Packages downloaded

`attrs` 26.1.0, `deepdiff` 9.3.0, `duckdb` 1.1.1, `iniconfig` 2.3.1, `jsonschema` 4.21.1 and 4.26.0, `jsonschema-specifications` 2025.9.1, `orderly-set` 5.5.0, `packaging` 26.4, `pluggy` 1.7.0, `pygments` 2.21.1, `pytest` 8.3.2, 8.4.2 and 9.2.0, `pytest-json-ctrf` 0.6.5, `pytest-json-report` 1.5.0, `pytest-metadata` 3.1.1, `pytest-timeout` 2.4.0, `pyyaml` 6.0.5, `referencing` 0.37.0, `rpds-py` 2026.12.2, `sqlglot` 24.1.3 and `typing-extensions` 4.16.0.

These are the approved packages and what they depend on. The grader does not fix the versions of its test tools. A real session may ask for other packages, and the grader downloads those when it grades.

## Code change

In [coding_grade.py](../../../tools/discern/coding_grade.py) one entry changed from `~/.ssh` to `~/.config`. The [probe test](../../../tools/discern/test_grader_file_probe.py) uses the new name in six places. Its 16 tests passed three times in Ubuntu. The 3 preparation tests passed on Windows. The grader's SHA-256 with LF line endings is now `19ad41161f5603147928a3cc489a0ec31c37844906d146f9b826d781b19cd599`.

## Builds

- `versions.cjs make 2f06f5c` exited 0. The four commits match [trial-versions](trial-versions.md). They exist only in the private clone and must be made again after [core-freeze](../../../task_list/queue/core-freeze.md).
- `coding.cjs check c423e6b 868cc69` exited 0. Both builds laid out both problems. `868cc69` is today's candidate, not a frozen build.
- The clone held only the two practice problems. The eight reserved problems were not opened.

## Before and after

- All 18,581 kit files kept their SHA-256 values.
- Permissions on 18 folders were identical, 8 of them outside `C:\tmp`.
- `C:/tmp/h6/discern` gained `check-Lmbw2H`, `script-XNoeku` and `script-bQNdSM`.
- In Ubuntu, `~/scbench` gained `.local`, `bin`, `python` and `uv-cache`. The runner's Python link and settings file changed. The runner and catalog checkouts stayed clean. The rest of the home folder's names, the shell files and the usual uv cache did not change.
- I did not compare the whole disk. Compilers and Git may have used the normal temporary folder.

## Independent check

A separate checker ran its own probes. It agreed on blocked paths, 42 of 42, and on writes, internet access, the grader check and the good scores. It found the token risk, the readable answers, the missing parent folders and the `~/.aws` link. This report now includes all four.

## Evidence

Scripts, raw answers and before and after lists are in `private/workers-ready`, which Git ignores. The Windows answers have SHA-256 `d5158ddb2ca755f89dffb770210f9778b73bda41e18627bb682b365ba2ef90e5` and `a7e05ad1cf32fb41e3f4e3bcdfbf8daa59b0e26fc26f78ee21be1404f926b372`.

Changed: the grader's protected list now names `~/.config`. The README states what scripts can reach. uv, two Pythons and 23 package versions were added to `~/scbench`.
Checked: `coding_grade.py check` -> exit 0. Two scripted Windows sessions -> 19 of 19 private paths blocked each time.
Left over: the owner's answer on the token risk, a first real session run alone and inspected, and new trial versions after the freeze.
Record: task 259.
