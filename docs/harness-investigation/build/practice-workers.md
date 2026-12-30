# Can the actual practice workers run on this PC?

**Inconclusive. Hold [practice-again](../../../task_list/queue/practice-again.md).** Neither worker could start safely from the available kit. Windows lacks the required Python and its launcher grants shared access. WSL lacks the runner, catalog and managed Python 3.12. No actual worker job or grade ran. All eight reserved problems stayed sealed.

[Task 247](../../../task_list/queue/practice-workers.md) used candidate `e8cafc564faed4b60f7037e87845d1acec4d5f66`. The requested builds resolve in `private/redesign-build` to `c423e6bfdc340fa17f584050b0f4f4b2425f33fe` and `2f06f5cd0857e5f37552b48ea1f1263aea61d006`. Neither was run. The owner ruled out installation. The lead chose to use existing local materials only. The benchmark cap and call count were both zero.

The lead assigned `/root/workers` as Astra high. The author and independent reviewer `/root/check1` (`gpt-6.2-sol`, high) both found the missing kit components and confirmed that `os.listdir` can report a readable file as blocked. The lead accepted the hold. Independent provider and project usage receipts were unavailable.

## What passed

- For each prerequisite in the [ledger](../../../task_list/results.jsonl), `git rev-parse HEAD:<result path>` matched the recorded blob and the working file matched its SHA-256. [Setup](practice-setup.md) was inconclusive. [Input selection](practice-input-scope.md), [mock isolation](practice-isolation.md) and [controller compatibility](practice-compat.md) were adopted.
- `python -B tools/discern/test_practice_render.py -v` passed 3 of 3 on Windows Python 3.12.10, exit 0. The fake loader and renderer checked practice selection, full selection and invalid arguments. The real catalog was never loaded. The [grader](../../../tools/discern/coding_grade.py) and [test](../../../tools/discern/test_practice_render.py) matched the [task 242 hashes](../../../task_list/checks/242.json).
- The SHA-256 checks below cover extracted binaries. The local client matched the Study 6 pin. Both package tools printed version 0.9.18 inside a private sandbox. Their hashes stayed the same after execution. These checks did not exercise the grader.

## Windows

PowerShell `Test-Path -PathType Leaf` returned false for `discern\python\python.exe`, `discern\rg\rg.exe` and `bin\claude.exe` under `C:\tmp\h6`. It also returned false for all four `private/discern/coding/inputs/{file_backup,etl_pipeline}/prompts/part_{1,2}.md` files. Node 22.21.0, Git Bash, Git and the .NET compiler were present.

The [worker](../../../tools/discern/worker.cjs) fixes its Python location and calls `icacls /grant` on that shared directory. The [coding check](../../../tools/discern/coding.cjs) prepares this kit and loops over every input directory. It checks layout. It never runs the worker's isolation probe. Study 6 at `79db5bc4b15c3c12139b5f69bdba1dc56170179e` fixes the root and client paths in `follow-up/study-006/e2e/profile.cjs`. Its `isolation.cjs` rejects scratch outside that root. Stopped before setup or client launch.

First provide a disposable Windows kit with Python, rg and the pinned client. The archived `profile.cjs` names CPython 3.11.18 in its `PYTHON` path. The worker replaces that path and does not verify the patch version. Give the launcher a private root and keep permission changes inside it. Verify the client version and run a harmless job through the actual container boundary.

## WSL

Ubuntu ran as UID 1000 on `6.6.87.2-microsoft-standard-WSL2`. Bash `test -e` found no `~/scbench` or required subpaths. These include `runner/.git`, `runner/.venv/bin/{python,slop-code}`, `catalog/.git`, `bin/{uv,uvx}`, `python` and `uv-cache`. The inventory exited 0. System Python was 3.12.3. The default uv installation directory contained only managed 3.10 entries.

Neither runner `de70a479acce7b565d2d0c772f48d7c881c15510` nor catalog `9cd9ca3a51c3d3e2a99d2488a25baf73a2204451` was found by `GIT_NO_LAZY_FETCH=1 git -C "$dir" cat-file -e "$pin^{commit}"` across the default uv cache's `git-v0/db/*` and `git-v0/checkouts/*/*` locations. This checks local cache locations only.

Provide the pinned checkouts, managed Python and a complete offline environment in a disposable home. Only then use the runner's `python tools/discern/coding_grade.py render-practice <private-folder>` for the two approved cases. Verify four prompts. The ordinary grading command attempts downloads. It needs an offline path before testing here. The grader's built-in probe uses directory listing even for a file, so a blocked result alone cannot prove a file was unreadable. Require positive reads, protected file checks, blocked networking, permitted writes, unchanged originals and correct grades for good and broken jobs before release.

## Reproduce the tool checks

Normal shell startup failed with Windows error 5. Approved foreground checks ran from the repository root. Use a fresh ignored folder. Both local extractions exited 0. `Get-FileHash` returned the Study 6 SHA-256 `e6652f9170a07df45f1db3e0520f1df0f7b385181ff74f70f49398a67b5fd320` for the 2.1.332 client.

```powershell
$d = 'private/practice-workers-247'
New-Item -ItemType Directory -Path $d -ErrorAction Stop
tar.exe -xf private/practice-setup/claude.tgz -C $d package/claude.exe
Get-FileHash "$d/package/claude.exe"
tar.exe -xf private/practice-setup/uv.tar.gz -C $d uv-x86_64-unknown-linux-gnu/uv uv-x86_64-unknown-linux-gnu/uvx
```

Use the previously verified [private binary](practice-isolation.md) under Ubuntu. Version checks and hash comparisons exited 0. SHA-256 was `7f73d66b9767a281c2cae604b7cd0b6eaa1f0dda5ae28b9067e6de745d9593eb` for uv and `2d14adbd124a9f4ebb49b6a3c66d220af523066ef47205a9f532056d3f3364ad` for uvx.

```bash
set -eu
test "$(id -u)" -ne 0
d="$HOME/.grader-243.QpjPSSkd"
bin="$PWD/private/practice-workers-247/uv-x86_64-unknown-linux-gnu"
echo "523da3e7399044be5163aee6f57a77a6bef7454376e28f0a0627920bae1b76b6  $d/bwrap" | sha256sum -c -
sha256sum "$bin/uv" "$bin/uvx"
for tool in uv uvx; do
  env -i "$d/bwrap" --unshare-all --die-with-parent --new-session --clearenv \
    --ro-bind /usr /usr --symlink usr/bin /bin --symlink usr/lib /lib --symlink usr/lib64 /lib64 \
    --ro-bind "$bin" /kit --proc /proc --dev /dev --tmpfs /tmp --setenv HOME /tmp \
    --setenv PATH /kit:/usr/bin:/bin "/kit/$tool" --version
done
sha256sum "$bin/uv" "$bin/uvx"
```
