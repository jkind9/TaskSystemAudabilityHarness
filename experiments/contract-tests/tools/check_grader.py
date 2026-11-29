"""Check that the local hidden-grader replay reproduces the official Study 8 failures.

Writes results/grader-replay.json: for each snapshot, the official and local failure sets.
"""

import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from common import HERE, hidden_grade, reference  # noqa: E402

STUDY = HERE.parents[1] / "follow-up/study-008/scb-results.json"
PROBLEMS = ("etl_pipeline", "file_backup", "layered_config_synthesizer")


def short(name):
    # Official: "checkpoint_1-Error/test_x[case]"; local: "checkpoint_1/test_x[case]".
    head, _, test = name.partition("/")
    return head.split("-")[0] + "/" + test


def main():
    rows = [r for r in json.loads(STUDY.read_text())["rows"]
            if r["problem"] in PROBLEMS and r["checkpoint"] in (1, 2)]
    report = {}
    for r in rows:
        local = hidden_grade(r["problem"], r["checkpoint"], HERE / "snapshots" / r["id"])
        local_fail = sorted(k for k, v in local.items() if v == "fail")
        official = sorted(short(n) for n in r["failureNames"])
        report[r["id"]] = {"official": official, "local": local_fail, "same": official == local_fail,
                           "collected": len(local)}
        print(f"{r['id']:48s} official={len(official):2d} local={len(local_fail):2d} same={official == local_fail}")
    for problem in PROBLEMS:
        for cp in (1, 2):
            local = hidden_grade(problem, cp, reference(problem, cp))
            bad = sorted(k for k, v in local.items() if v != "pass")
            report[f"{problem}-{cp}-reference"] = {"local": bad, "collected": len(local)}
            print(f"{problem}-{cp}-reference not passing: {bad}")
    out = HERE / "results" / "grader-replay.json"
    out.parent.mkdir(exist_ok=True)
    out.write_text(json.dumps(report, indent=1) + "\n")


if __name__ == "__main__":
    main()
