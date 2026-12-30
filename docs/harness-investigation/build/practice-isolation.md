# Can the WSL grader isolate a practice job?

**The mock job passed. Keep live practice on hold.** The [earlier check](practice-setup.md) found that Ubuntu 24.04’s candidate lacked two overlay options. A verified Ubuntu bubblewrap 0.11.1 binary ran both on this PC as UID 1000 under WSL2 kernel `6.6.87.2-microsoft-standard-WSL2`. The host supports the required operations in this layout. No system package, permission policy or profile changed.

[Task 243](../../../task_list/queue/practice-isolation.md) used candidate `75ba59d5f5c46096a3409e09a59fe964cbf041e5`. The probe followed the [grader’s sandbox command](../../../tools/discern/coding_grade.py#L33) with an empty substitute for `/etc`, dummy directories and system Python. It used no real inputs, host credentials or benchmark calls. It tested the isolation options separately from the pinned runner and its environment.

| Test | Observation |
|---|---|
| Work directory | The job read the control and wrote a result the host recovered. |
| Hidden files | Four dummy files under one hidden parent each raised FileNotFoundError inside. The originals stayed unchanged. The grader’s four real path checks remain open. |
| Read-only runner | The marker was readable. A write returned EROFS. |
| Temporary package cache | The job read and changed a value. The host retained its original value. |
| Network | The network namespace changed. A UDP route check to a documentation address returned ENETUNREACH. No packet was sent. |

## Verify the package

The private WSL directory `~/.grader-243.QpjPSSkd` retains the archive, executable, mock files and selected output in `probe.log`. A second `sha256sum bwrap.deb bwrap` in that folder matched both hashes below.

Ubuntu’s [resolute-security index](https://security.ubuntu.com/ubuntu/dists/resolute-security/InRelease) dated 30 December 2026 verified with `gpgv --keyring /usr/share/keyrings/ubuntu-archive-keyring.gpg InRelease`. The signing key was `F6ECB3762474EDA9D21B7022871920D1991BC93C`. The [amd64 package list](https://security.ubuntu.com/ubuntu/dists/resolute-security/main/binary-amd64/by-hash/SHA256/0ec5ce5b6da82ac58afdd040835f99b40c5750a55d3ee0704742562aaaae2f4b) matched SHA-256 `0ec5ce5b6da82ac58afdd040835f99b40c5750a55d3ee0704742562aaaae2f4b` in that index. Its bubblewrap entry supplied the URL path and checksum below. Signature and checksum checks exited 0. The extracted binary had SHA-256 `523da3e7399044be5163aee6f57a77a6bef7454376e28f0a0627920bae1b76b6`.

## Repeat in Ubuntu with Bash

Run as a regular user. One earlier invocation stopped because the temporary directory had disappeared between WSL calls. Another stopped at `Can't chdir` because mounting a fresh `/tmp` hid the test runner. Both exited nonzero before the Python checks. The following layout keeps the test under the user home as the grader does. It exited 0, including the checks outside the sandbox.

```bash
set -eu -o pipefail
test "$(id -u)" -ne 0
umask 077
d=$(mktemp -d "$HOME/.grader-243.XXXXXXXX")
echo "${d##*/}"
cd "$d"
base=https://security.ubuntu.com/ubuntu
curl -q -fsS --max-time 30 "$base/pool/main/b/bubblewrap/bubblewrap_0.11.1-1ubuntu0.3_amd64.deb" -o bwrap.deb
echo 'd3a6c1b6b0e0474eaed6dbd055c0d601fd875af153976a0dc4aae75f4ea10868  bwrap.deb' | sha256sum -c -
dpkg-deb --fsys-tarfile bwrap.deb | tar -xOf - ./usr/bin/bwrap > bwrap
chmod 700 bwrap
sha256sum bwrap
./bwrap --version
./bwrap --help | grep -E -- '--overlay-src|--tmp-overlay'
mkdir runner catalog etc bin python cache work hidden
for f in drive users key profile; do echo dummy >"hidden/$f"; done
echo start > cache/value
echo ok > work/control
echo locked > runner/marker
net=$(readlink /proc/self/ns/net)
env -i "$d/bwrap" --unshare-all --die-with-parent --new-session --clearenv \
  --symlink usr/bin /bin --symlink usr/lib /lib --symlink usr/lib64 /lib64 --symlink usr/sbin /sbin \
  --ro-bind /usr /usr --ro-bind "$d/etc" /etc --ro-bind "$d/runner" "$d/runner" \
  --ro-bind "$d/catalog" "$d/catalog" --ro-bind "$d/bin" "$d/bin" --ro-bind "$d/python" "$d/python" \
  --proc /proc --dev /dev --tmpfs /tmp --overlay-src "$d/cache" --tmp-overlay "$d/cache" \
  --bind "$d/work" "$d/work" --chdir "$d/runner" --setenv PATH /usr/bin:/bin \
  /usr/bin/python3 -B - "$d" "$net" <<'PY'
from pathlib import Path
import errno, os, socket, sys
d = Path(sys.argv[1])
assert (d/'work/control').read_text() == 'ok\n'
(d/'work/result').write_text('saved')
for f in ('drive', 'users', 'key', 'profile'):
    try: (d/'hidden'/f).read_text()
    except FileNotFoundError: print(f, 'hidden')
    else: raise AssertionError(f)
assert Path('marker').read_text() == 'locked\n'
try: Path('marker').write_text('changed')
except OSError as exc: assert exc.errno == errno.EROFS
else: raise AssertionError('runner writable')
value = d/'cache/value'
assert value.read_text() == 'start\n'
value.write_text('edited')
assert value.read_text() == 'edited'
assert os.readlink('/proc/self/ns/net') != sys.argv[2]
with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
    assert s.connect_ex(('192.0.2.1', 9)) == errno.ENETUNREACH
print('work, read-only mount, overlay and network checks passed')
PY
test "$(cat work/result)" = saved
test "$(cat cache/value)" = start
test "$(cat runner/marker)" = locked
for f in drive users key profile; do test "$(cat "hidden/$f")" = dummy; done
echo 'host checks passed'
```

## What remains

The grader starts `bwrap` by name. In the same private directory, `PATH="$PWD:/usr/bin:/bin" /usr/bin/python3 -I -B -c 'import subprocess; subprocess.run(["bwrap", "--version"], check=True)'` printed `bubblewrap 0.11.1` and exited 0. Supply that PATH to the grader process only. Its own `--setenv PATH` applies inside the sandbox. The test folder and binary both had mode 700. After the probe, `command -v bwrap` still found no binary on the ordinary PATH. The package database had no bubblewrap entry and `~/scbench` remained absent.

The [setup gaps](practice-setup.md) still include the Windows kit, pinned Linux tools and practice prompts. Test both actual workers and verify allowance before [practice](../../../task_list/queue/practice-again.md). The lead assigned `/root/isolation` as Astra high, `gpt-6.3-astra`. Project token use is unknown. Windows denied normal shell startup. Approved foreground commands ran the checks.
