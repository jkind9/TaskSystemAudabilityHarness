"""Run a preceding solution against exactly the same grader as its successor."""

import argparse
import os
import shutil
from pathlib import Path

from scbench_grade import IGNORE, LIVE, PLAN, WORK, grade, grader_env, save


def compare(problem, checkpoint, arm):
    if problem not in PLAN["problems"] or arm not in PLAN["arms"] or not 2 <= checkpoint <= PLAN["problems"][problem]:
        raise ValueError("Adjacent checkpoint pair required")
    current = f"{problem}-{checkpoint}-{arm}"
    previous = f"{problem}-{checkpoint - 1}-{arm}"
    snapshot = LIVE / "snapshots" / previous
    staging = WORK / "same-grader" / current
    clean = staging / "source"
    if not clean.exists():
        shutil.copytree(snapshot, clean, ignore=lambda folder, names: [n for n in names if n in IGNORE or (Path(folder) / n).is_symlink()])
    result = grade(clean, staging / "grade", problem, checkpoint)
    save(LIVE / "same-grader" / (current + ".json"), result)
    return result


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("problem")
    parser.add_argument("checkpoint", type=int)
    parser.add_argument("arm")
    args = parser.parse_args()
    os.environ.update(grader_env())
    scored = compare(args.problem, args.checkpoint, args.arm)
    print(Path(__file__).name, args.problem, args.checkpoint, args.arm, scored["valid"])
