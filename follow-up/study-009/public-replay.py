"""Independently repeat the four-way DAG checkpoint on its saved submissions."""

import argparse
import hashlib
import json
import subprocess
import sys
from pathlib import Path
from tempfile import TemporaryDirectory

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "study-008"))
import evidence
import scbench_grade as grader


def read(path):
    return json.loads(path.read_bytes())


def snapshot_hash(folder):
    if not folder.is_dir() or folder.is_symlink():
        raise ValueError("Missing saved submission")
    files = [(file.relative_to(folder).as_posix(), grader.digest(file)) for file in sorted(folder.rglob("*"))
             if file.is_file() and not file.is_symlink() and not set(file.relative_to(folder).parts) & grader.IGNORE]
    return hashlib.sha256(json.dumps(files, separators=(",", ":")).encode()).hexdigest()


def decision(root, protocol):
    expected, stage = evidence.fourway_paths(protocol, root.parent)
    state = read(root / "progress.json")
    ready = read(stage / "four-readiness.json")
    public = state.get("public") or {}
    if root != expected or state.get("id") != expected.name or ready["protocol"] != protocol["id"]:
        raise ValueError("Wrong campaign")
    if (state.get("candidate") != ready["candidate"] or ready["candidate"]["revision"] != protocol["candidateRevision"]
            or not ready["noModelHookProbe"]["checks"] or not all(ready["noModelHookProbe"]["checks"].values())):
        raise ValueError("Candidate differs from its sealed preflight")
    if dict(ready["controller"]).get("four-protocol.json") != grader.digest(HERE / "four-protocol.json"):
        raise ValueError("Four-way protocol changed after preflight")
    if not state.get("ended") or state.get("active") or public.get("active") or public.get("status") not in {"completed", "skipped"}:
        raise ValueError("Campaign has no terminal public decision")
    return public


def canonical(root, protocol):
    plan = grader.PLAN
    reference = root.parent / plan["id"] / "grades/dag_execution-1-stock.json"
    inputs = root.parent / (plan["id"] + "-inputs")
    if (grader.digest(reference) != protocol["public"]["referenceReceiptSha256"] or
            grader.digest(inputs / "controls.json") != protocol["public"]["controlsSha256"]):
        raise ValueError("DAG reference names or reference controls changed")
    signature = read(root.parent / (plan["id"] + "-ready.json"))["signature"]
    for file in (Path(grader.__file__), grader.ENVIRONMENT):
        if signature[file.name] != grader.digest(file):
            raise ValueError(f"Official grader input changed: {file.name}")
    for key, folder in (("runner", grader.RUNNER), ("catalog", grader.CATALOG)):
        if (grader.output("git", "rev-parse", "HEAD", cwd=folder) != plan[key]
                or grader.output("git", "diff", "HEAD", "--name-only", cwd=folder)):
            raise ValueError(f"Official {key} checkout changed")
    if grader.output("docker", "image", "inspect", "-f", "{{.Id}}", "slop-code:python3.12-scbench-pilot") != plan["gradeImage"]:
        raise ValueError("Official grader image changed")
    names = set(read(reference)["tests"])
    if len(names) != 33:
        raise ValueError("Canonical DAG grade has an unexpected number of tests")
    return names


def outcomes(file, names):
    grade = read(file)
    tests = grade.get("tests", {})
    if (grade.get("valid") is not True or grade.get("problem") != "dag_execution" or grade.get("checkpoint") != 1
            or grade.get("collected") != 33 or set(tests) != names or not set(tests.values()) <= {"passed", "failed", "skipped"}
            or grade["metrics"]["total_tests"] != 33 or grade["metrics"]["passed_tests"] != list(tests.values()).count("passed")):
        raise ValueError(f"Invalid named test outcomes: {file.name}")
    return tests


def compare_arm(root, public, arm, names):
    key = f"dag_execution-1-{arm}"
    phase = public.get(arm, {})
    if public["status"] == "skipped":
        return {"status": "skipped", "reason": public.get("reason")}
    if key not in public.get("completed", []):
        if public.get("valid"):
            raise ValueError(f"Valid public stage omits {arm}")
        return {"status": "absent", "reason": "No completed case receipt"}
    original = root / "public/grades" / (key + ".json")
    if not phase.get("gradeValid"):
        if public.get("valid") or (original.is_file() and read(original).get("valid")):
            raise ValueError("Public decision disagrees with the saved grade")
        return {"status": "ungraded", "reason": phase.get("stopReason") or phase.get("reason") or "No valid original grade"}
    tests = outcomes(original, names)
    if phase.get("evaluationHash") != read(original)["evaluationHash"]:
        raise ValueError("Original grade differs from its public decision")
    source = root / "public/snapshots" / key
    before = snapshot_hash(source)
    grader.live("dag_execution", 1, arm, replay=True)
    repeated = root / "public/replays" / (key + ".json")
    new = outcomes(repeated, names)
    if before != snapshot_hash(source):
        raise ValueError("Saved submission changed during the replay")
    changed = {n: [tests[n], new[n]] for n in sorted(names) if tests[n] != new[n]}
    return {"status": "mismatch" if changed else "matched", "matching": len(names) - len(changed),
            "total": len(names), "changed": changed, "snapshotSha256": before,
            "originalGradeSha256": grader.digest(original), "replayGradeSha256": grader.digest(repeated)}


def run(root, target):
    root = root.resolve()
    protocol = read(HERE / "four-protocol.json")
    public = decision(root, protocol)
    names = canonical(root, protocol) if public["status"] == "completed" else set()
    result = {"run": root.name, "candidate": protocol["candidateRevision"], "decision": public["status"],
              "canonicalGradeSha256": protocol["public"]["referenceReceiptSha256"], "arms": {}}
    with TemporaryDirectory(prefix="claude-day-dag-replay-") as scratch:
        grader.LIVE, grader.WORK = root / "public", Path(scratch)
        grader.PLAN = {**grader.PLAN, "arms": protocol["arms"]}
        for arm in protocol["arms"]:
            try:
                row = compare_arm(root, public, arm, names)
            except (OSError, ValueError, KeyError, subprocess.SubprocessError) as error:
                row = {"status": "error", "reason": str(error)}
            result["arms"][arm] = row
    grader.save(target, result)
    if any(row["status"] in {"error", "mismatch"} for row in result["arms"].values()):
        raise ValueError(f"Public outcomes did not reproduce. See {target}")
    return result


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("run", type=Path)
    report = run(parser.parse_args().run, HERE / "public-replay.json")
    print({arm: result["status"] for arm, result in report["arms"].items()})
