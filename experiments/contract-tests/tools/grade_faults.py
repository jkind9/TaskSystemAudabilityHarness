"""Grade every seeded fault with the hidden checkpoint 1 tests; writes results/fault-grades.json."""

import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from common import HERE, hidden_grade  # noqa: E402
from faults import FAULTS, OUT  # noqa: E402


def main():
    report = {}
    for problem, fid, spec, *_rest, what in FAULTS:
        got = hidden_grade(problem, 1, OUT / problem / fid)
        failed = sorted(k for k, v in got.items() if v == "fail")
        report[fid] = {"problem": problem, "spec": spec, "what": what, "hiddenFailed": failed,
                       "collected": len(got)}
        print(f"{fid:30s} hidden failures {len(failed):2d}/{len(got)}")
    (HERE / "results" / "fault-grades.json").write_text(json.dumps(report, indent=1) + "\n")


if __name__ == "__main__":
    main()
