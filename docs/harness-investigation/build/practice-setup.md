# Can coding practice start on this PC?

**Hold practice.** The first missing component is the Windows worker’s Python 3.11 installation. The pinned client is available. The worker expects it in a shared directory and grants access to shared Python during setup. The grader also lacks a compatible sandbox. No benchmark session started.

[Practice compatibility](practice-compat.md) restored the documented rule that new work stops when recorded usage reaches the cap. That controller check passed with simulated workers. This machine still needs an isolated setup before a live rehearsal.

[Task 241](../../../task_list/queue/practice-setup.md) followed [meter preflight](meter-preflight.md) on candidate at `3b55eea5588a6d2299046afc1124e083b3e4113f`. The comparison builds resolve in `private/redesign-build` to `c423e6bfdc340fa17f584050b0f4f4b2425f33fe` and `2f06f5cd0857e5f37552b48ea1f1263aea61d006`. The [practice brief](../../../task_list/queue/practice-again.md) allows only `file_backup` and `etl_pipeline`.

## Windows worker

PowerShell `Test-Path` and Node `fs.existsSync` both found these required paths missing under `C:\tmp\h6`.

- `discern\python\python.exe` and `bin\claude.exe` are required by the [worker](../../../tools/discern/worker.cjs) and archived Study 6.
- `discern\rg\rg.exe` is missing too. A separate copy of rg is on PATH. Node 22.21.0, the .NET compiler, Git Bash and Git’s mingw64 executable are present.
- The [coding runner](../../../tools/discern/coding.cjs) copies `prompts/part_1.md` and `prompts/part_2.md` for each named problem. All four file checks under `private/discern/coding/inputs/<problem>/` returned false.

The worker calls `icacls /grant` on the shared Python directory. Study 6 also fixes its tools under `C:\tmp\h6`. Running `coding.cjs check` prepares that worker and enumerates every input folder. A private archive alone cannot exercise that path. A disposable Windows kit needs its own tool paths and permissions before testing that the worker cannot reach a protected fixture.

## Public pins checked on 30 December 2026

Only the tool archives are staged in ignored `private/practice-setup/`. Each comparison below returned true. No downloaded program ran.

| Local file | Source and verification |
|---|---|
| `claude.tgz` | [npm metadata](https://registry.npmjs.org/@anthropic-ai%2fclaude-code-win32-x64/2.1.332) supplied the tarball URL and SHA-512 integrity value. The 186,724,863-byte archive matched. Streaming `package/claude.exe` from the archive yielded SHA-256 `e6652f9170a07df45f1db3e0520f1df0f7b385181ff74f70f49398a67b5fd320`. This matches `follow-up/study-006/protocol.json` at archived revision `79db5bc4b15c3c12139b5f69bdba1dc56170179e`. The launcher's runtime version check remains open. |
| `uv.tar.gz` | The 22,270,189-byte [uv 0.9.18 Linux x86-64 GNU archive](https://github.com/astral-sh/uv/releases/tag/0.9.18) matched the release asset digest. It contains uv and uvx. |
| `bwrap.deb` | The [Ubuntu package](https://security.ubuntu.com/ubuntu/pool/main/b/bubblewrap/bubblewrap_0.9.0-1ubuntu0.3_amd64.deb) matched the local APT index SHA-256. Its binary lacks both overlay flags required by the grader. |

GitHub’s commit metadata returned the exact pinned [runner](https://api.github.com/repos/SprocketLab/slop-code-bench/git/commits/de70a479acce7b565d2d0c772f48d7c881c15510) and [catalog](https://api.github.com/repos/gabeorlanski/scb-problems/git/commits/9cd9ca3a51c3d3e2a99d2488a25baf73a2204451) revisions. The runner’s pinned `pyproject.toml` requires Python 3.12 or later. Catalog inspection stopped at commit metadata. Dependency resolution and prompt rendering remain untested.

## Ubuntu grader

Ubuntu 24.04.4 on WSL x86-64 has system Python 3.12.3. The [documented setup](../../../tools/discern/README.md#coding) requires managed Python 3.12. The entire `~/scbench` directory was absent. Tests for the runner virtual environment, managed Python, uv, uvx and both Git checkouts all returned missing. A user and network namespace probe succeeded. Bubblewrap is absent from PATH.

Repeat inside Ubuntu from `private/practice-setup` after downloading the listed package as `bwrap.deb`.

```sh
unshare --user --map-root-user --net /bin/true
apt-cache policy bubblewrap
apt-cache show bubblewrap | awk '/^SHA256:/ {print $2, " bwrap.deb";exit}' | sha256sum -c -
dpkg-deb --fsys-tarfile bwrap.deb | tar -xOf - ./usr/bin/bwrap | strings | grep -E -- '--(unshare-all|tmp-overlay|overlay-src|ro-bind)'
dpkg-deb --fsys-tarfile bwrap.deb | tar -xOf - ./usr/bin/bwrap | strings | grep -c -e --tmp-overlay -e --overlay-src
```

The first four commands exited 0. The package matched the APT candidate `0.9.0-1ubuntu0.3`. Its help strings included `--unshare-all` and `--ro-bind`. The final command printed 0 and exited 1. The [grader](../../../tools/discern/coding_grade.py) passes both missing options on every sandbox invocation. [Upstream 0.11.0](https://github.com/containers/bubblewrap/blob/v0.11.0/bubblewrap.c) lists both options. A compatible isolated build still needs a real containment check.

For the public archives, use `curl.exe -q -fsSL` with the npm `dist.tarball` and uv release asset URLs. Compare the npm SHA-512 in base64 with `dist.integrity`. Pipe the raw bytes from `tar.exe -xOf private/practice-setup/claude.tgz package/claude.exe` directly to Node’s SHA-256 hash using `child_process.spawn`. Compare the other archive with `Get-FileHash -Algorithm SHA256`. Both downloads, both commit queries and the three integrity comparisons exited 0.

## What still needs proof

The grader’s `render` loops over the full problem list. The coding runner’s `--problems` option applies later. [Practice input scope](../../../task_list/queue/practice-input-scope.md) owns the two-case selector. After that check, use only approved inputs in an isolated kit. Require both workers’ access probes, four blocked paths, blocked networking and a readable positive control in the grader before launch. Provider allowance and actual billing remain unknown. Shared permissions and profiles were untouched.

The lead assigned `/root/setup` on `gpt-6.2-sol` at high effort. Ordinary Windows shell startup failed with access denied. Approved foreground commands enabled the checks. Benchmark calls were zero. Project token use is unknown.
