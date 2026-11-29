"""Replay each worker's own checkpoint 1 tests on its checkpoint 1 code and on its checkpoint 2 code.

The checkpoint 1 tests folder is laid over a copy of the target, the way a kept suite would sit in
the repository at the next change. Writes results/own-tests.json.
"""

import json
import shutil
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from common import HERE, run_pytest  # noqa: E402

ARMS = ("stock", "everyday", "superpowers-windows")
PROBLEMS = ("etl_pipeline", "file_backup", "layered_config_synthesizer")


def replay(tests_from, target):
    with tempfile.TemporaryDirectory() as tmp:
        work = Path(tmp) / "work"
        shutil.copytree(target, work, ignore=shutil.ignore_patterns("tests"))
        shutil.copytree(tests_from / "tests", work / "tests")
        found = {}
        for test_file in sorted((work / "tests").glob("test_*.py")):
            got, error = run_pytest(test_file, {}, ["--rootdir", str(work)], cwd=work)
            if error:
                found[test_file.name] = {"collectError": error[-300:]}
            found.update({f"{test_file.name}::{k}": v for k, v in got.items()})
        return found


def main():
    report = {}
    for problem in PROBLEMS:
        for arm in ARMS:
            snap1 = HERE / "snapshots" / f"{problem}-1-{arm}"
            if not list(snap1.glob("tests/test_*.py")):
                report[f"{problem}-{arm}"] = {"cp1Tests": 0}
                continue
            own = replay(snap1, snap1)
            later = replay(snap1, HERE / "snapshots" / f"{problem}-2-{arm}")
            lost = sorted(k for k, v in own.items() if v == "pass" and later.get(k) != "pass")
            report[f"{problem}-{arm}"] = {"cp1Tests": len(own),
                                          "passOnOwnCp1": sum(v == "pass" for v in own.values()),
                                          "passOnOwnCp2": sum(later.get(k) == "pass" for k in own),
                                          "lostAtCp2": lost}
            print(problem, arm, report[f"{problem}-{arm}"]["cp1Tests"], "tests; lost at cp2:", lost)
    (HERE / "results" / "own-tests.json").write_text(json.dumps(report, indent=1) + "\n")


if __name__ == "__main__":
    main()
