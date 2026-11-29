"""Run one CLI invocation against several implementations and print what each returns.

Usage: probe.py <problem> <case-dir-or-none> <arg string> <impl dir>...
The case's files/ (config) or nothing is copied into a fresh temp folder, which is the cwd.
"""

import shlex
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ENTRY = {"etl_pipeline": "etl_pipeline.py", "file_backup": "backup_scheduler.py",
         "layered_config_synthesizer": "synth_configs.py"}


def main():
    problem, case, args, *impls = sys.argv[1:]
    for impl in impls:
        with tempfile.TemporaryDirectory() as tmp:
            if case != "none":
                shutil.copytree(Path(case) / "files", tmp, dirs_exist_ok=True)
                (Path(tmp) / "out").mkdir(exist_ok=True)
            cmd = [sys.executable, str(Path(impl).resolve() / ENTRY[problem]), *shlex.split(args)]
            r = subprocess.run(cmd, cwd=tmp, capture_output=True, text=True, timeout=30,
                               stdin=subprocess.DEVNULL)
            print(f"=== {Path(impl).name} exit={r.returncode}")
            print(r.stdout[-1500:], r.stderr[-600:], sep="\n--stderr--\n")
            out = Path(tmp) / "out"
            for f in sorted(out.glob("*")) if out.exists() else []:
                print(f"--- {f.name}: {f.read_text()[:800]}")


if __name__ == "__main__":
    main()
