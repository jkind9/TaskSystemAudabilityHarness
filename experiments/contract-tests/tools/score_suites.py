"""Run derived test files twice against clean references, Study 8 snapshots and seeded faults.

Usage: score_suites.py [--cp2-faults] <suite.py>...   (the problem is read from the path)
--cp2-faults runs only the checkpoint 2 faults and merges them into an existing scores.json.
Writes <suite dir>/scores.json with each test's outcome on every target:
  pass / fail (same result both runs), flaky (runs differ), absent (not collected that run).
"""

import json
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from common import HERE, entry_command, reference, run_pytest  # noqa: E402
from faults import FAULTS, FAULTS_CP2, OUT  # noqa: E402

ARMS = ("stock", "everyday", "superpowers-windows")
PROBLEMS = ("etl_pipeline", "file_backup", "layered_config_synthesizer")


def targets(problem, only_cp2):
    found = {}
    if not only_cp2:
        found = {"ref1": reference(problem, 1), "ref2": reference(problem, 2)}
        for cp in (1, 2):
            for arm in ARMS:
                found[f"snap{cp}-{arm}"] = HERE / "snapshots" / f"{problem}-{cp}-{arm}"
    for p, fid, *_ in ([] if only_cp2 else FAULTS) + FAULTS_CP2:
        if p == problem:
            found[fid] = OUT / problem / fid
    return found


def twice(suite, problem, impl, target):
    env = {"ENTRY": entry_command(problem, impl)}
    if problem == "layered_config_synthesizer" and (target == "ref2" or target.startswith("snap2-") or target.endswith("_cp2")):
        # Checkpoint 2 requires --fragments; the official regression grader adds it the same way.
        env["ENTRY"] = f"{sys.executable} {Path(__file__).parent / 'adapt_cp2.py'} {Path(impl).resolve() / 'synth_configs.py'}"
    runs = [run_pytest(suite, env, ["-p", "no:randomly"], timeout=900) for _ in range(2)]
    names = set(runs[0][0]) | set(runs[1][0])
    merged = {}
    for name in names:
        a, b = runs[0][0].get(name, "absent"), runs[1][0].get(name, "absent")
        merged[name] = a if a == b else "flaky"
    return merged, runs[0][1] or runs[1][1]


def score(suite, only_cp2=False):
    suite = Path(suite).resolve()
    problem = next(p for p in PROBLEMS if p in suite.parts)
    found = targets(problem, only_cp2)
    with ThreadPoolExecutor(10) as pool:
        results = dict(zip(found, pool.map(lambda t: twice(suite, problem, found[t], t), found)))
    previous = json.loads((suite.parent / "scores.json").read_text()) if only_cp2 else {}
    tests = previous.get("tests", {})
    for target, (merged, _error) in results.items():
        for name, outcome in merged.items():
            tests.setdefault(name, {})[target] = outcome
    errors = {**previous.get("errors", {}), **{t: e for t, (_m, e) in results.items() if e}}
    report = {"suite": str(suite.relative_to(HERE)), "problem": problem, "tests": tests, "errors": errors}
    (suite.parent / "scores.json").write_text(json.dumps(report, indent=1) + "\n")
    return report


if __name__ == "__main__":
    only_cp2 = "--cp2-faults" in sys.argv
    for path in (a for a in sys.argv[1:] if a != "--cp2-faults"):
        r = score(path, only_cp2)
        sound = sum(1 for o in r["tests"].values() if o.get("ref1") == "pass")
        print(f"{r['suite']}: {len(r['tests'])} tests, {sound} pass on ref1, errors on {sorted(r['errors'])}")
