"""Summarise every scores.json into results/summary.json and print one table per problem.

Terms used in the output:
  sound      - the test passes on both runs against the clean checkpoint 1 reference;
  carries    - a sound test also passes twice on the clean checkpoint 2 reference;
  detects F  - at least one sound test fails on both runs against fault F;
  own-code   - tests failing on a Study 8 submission, the signal its worker would have seen;
  regression - a sound test that passes on the setup's checkpoint 1 code and fails on its checkpoint 2 code;
  faultsCp2  - detection of the same faults seeded in the checkpoint 2 reference, by tests that carry.
"""

import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from common import HERE  # noqa: E402
from faults import FAULTS, FAULTS_CP2  # noqa: E402

ARMS = ("stock", "everyday", "superpowers-windows")


def usage(trial_dir):
    path = trial_dir / "response.json"
    if not path.exists():
        return None
    u = json.loads(path.read_text(encoding="utf-8")).get("usage", {})
    parts = {k: u.get(k, 0) for k in ("input_tokens", "cache_creation_input_tokens",
                                      "cache_read_input_tokens", "output_tokens")}
    return {**parts, "raw": sum(parts.values())}


def unspecified(trial_dir):
    path = trial_dir / "notes.md"
    if not path.exists():
        return None
    text = path.read_text(encoding="utf-8")
    after = text.split("Unspecified", 1)[1] if "Unspecified" in text else ""
    return {"items": len(re.findall(r"^\s*(?:[-*]|\d+\.)\s", after, re.M)), "text": after.strip()}


def summarise(scores):
    tests = scores["tests"]
    problem = scores["problem"]
    sound = sorted(t for t, o in tests.items() if o.get("ref1") == "pass")
    unsound = sorted(t for t in tests if t not in sound)
    carries = [t for t in sound if tests[t].get("ref2") == "pass"]
    faults = {}
    for p, fid, spec, *_ in FAULTS:
        if p == problem:
            hits = [t for t in sound if tests[t].get(fid) == "fail"]
            faults[fid] = {"spec": spec, "detected": bool(hits), "tests": hits}
    # A kept checkpoint 1 test guards checkpoint 2 only if it passes on the clean checkpoint 2 reference.
    faults_cp2 = {}
    for p, fid, spec, *_ in FAULTS_CP2:
        if p == problem:
            hits = [t for t in carries if tests[t].get(fid) == "fail"]
            faults_cp2[fid] = {"spec": spec, "detected": bool(hits), "tests": hits}
    own = {}
    for cp in (1, 2):
        for arm in ARMS:
            target = f"snap{cp}-{arm}"
            failing = [t for t, o in tests.items() if o.get(target) == "fail"]
            own[target] = {"failing": len(failing), "soundFailing": sum(t in sound for t in failing),
                           "unsoundFailing": [t for t in failing if t not in sound]}
    regressions = {arm: [t for t in carries if tests[t].get(f"snap1-{arm}") == "pass"
                         and tests[t].get(f"snap2-{arm}") == "fail"] for arm in ARMS}
    inferred = [t for t in tests if "inferred" in t]
    return {"tests": len(tests), "sound": len(sound), "unsound": unsound, "carries": len(carries),
            "breaksOnRef2": [t for t in sound if t not in carries], "faults": faults, "faultsCp2": faults_cp2, "ownCode": own,
            "regressions": regressions, "inferred": len(inferred),
            "inferredSound": sum(t in sound for t in inferred), "errors": scores.get("errors", {})}


def rulings_for(suite, unsound, rulings):
    """Verdict counts for tests that fail on the reference; parameters share their function's ruling."""
    counts = {}
    for test in unsound:
        verdict = rulings.get(f"{suite}::{test.split('[')[0]}", ["unruled"])[0]
        counts[verdict] = counts.get(verdict, 0) + 1
    return counts


def main():
    hidden = json.loads((HERE / "results" / "fault-grades.json").read_text())
    rulings = json.loads((HERE / "results" / "adjudication.json").read_text())["rulings"]
    rows = []
    for path in sorted(HERE.glob("*/**/scores.json")):
        scores = json.loads(path.read_text())
        row = {"suite": scores["suite"], "problem": scores["problem"], **summarise(scores)}
        row["rulings"] = rulings_for(scores["suite"], row["unsound"], rulings)
        if "trial" in path.parts:
            row["condition"] = path.parent.name.rsplit("-", 1)[0]
            row["usage"] = usage(path.parent)
            row["unspecified"] = unspecified(path.parent)
            row["lines"] = len((path.parent / "suite.py").read_text(encoding="utf-8").splitlines())
        else:
            row["condition"] = "minimal"
            row["lines"] = len((path.parent / "suite.py").read_text(encoding="utf-8").splitlines())
        rows.append(row)
    out = {"rows": rows, "hiddenFaultDetection": {k: bool(v["hiddenFailed"]) for k, v in hidden.items()}}
    (HERE / "results" / "summary.json").write_text(json.dumps(out, indent=1) + "\n")
    for problem in sorted({r["problem"] for r in rows}):
        print(f"\n## {problem}")
        print("suite | tests | sound | carries | faults detected (stated/inferred/unstated) | raw tokens | output")
        for r in (r for r in rows if r["problem"] == problem):
            by = {}
            for f in r["faults"].values():
                key = f["spec"]
                hit, total = by.get(key, (0, 0))
                by[key] = (hit + f["detected"], total + 1)
            det = " / ".join(f"{by.get(k, (0, 0))[0]}/{by.get(k, (0, 0))[1]}" for k in ("stated", "inferred", "unstated"))
            u = r.get("usage") or {}
            print(f"{r['suite']} | {r['tests']} | {r['sound']} | {r['carries']} | {det} | "
                  f"{u.get('raw', '-')} | {u.get('output_tokens', '-')}")


if __name__ == "__main__":
    main()
