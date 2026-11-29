"""Save submitted source, per-case receipts and official grade summaries in a local archive."""

import hashlib
import json
import os
import re
import tempfile
import zipfile
from pathlib import Path


HERE = Path(__file__).resolve().parent
SCRATCH = Path("C:/tmp/h6")
PRIMARY = json.loads((HERE / "protocol.json").read_text())["id"]
OFFICIAL = json.loads((HERE / "slop.json").read_text())["id"]
QUEUED = json.loads((HERE / "queued.json").read_text())["id"]
FOUR_PROTOCOL_FILE = HERE.parent / "study-009" / "four-protocol.json"
EXCLUDE = {".git", ".claude", ".superpowers", ".venv", ".pytest_cache", ".mypy_cache",
           ".ruff_cache", "__pycache__", ".ids", "node_modules", "files", "home", "credentials",
           ".credentials.json", "credentials.json", "cookies", ".codex", ".aws", ".ssh"}
SOURCE = {".py", ".js", ".cjs", ".mjs", ".ts", ".sh", ".ps1", ".sql", ".toml", ".md", ".yaml", ".yml",
          ".json", ".jsonl", ".csv", ".tsv", ".ini", ".cfg", ".txt", ".xml"}


def submitted(folder, boundary=None):
    if not folder.is_dir() or folder.is_symlink():
        return
    base = folder.resolve()
    if boundary is not None and not base.is_relative_to(boundary.resolve()):
        raise ValueError(f"Submission outside its campaign: {folder}")
    def report_error(error):
        raise error
    for parent, dirs, names in os.walk(folder, followlinks=False, onerror=report_error):
        parent = Path(parent)
        dirs[:] = [d for d in sorted(dirs) if d.lower() not in EXCLUDE and not (parent / d).is_symlink()
                   and (parent / d).resolve().is_relative_to(base)]
        for name in sorted(names):
            file = parent / name
            if name.lower() in EXCLUDE or file.is_symlink() or not file.resolve().is_relative_to(base) or (file.suffix.lower() not in SOURCE and name not in {"uv.lock", "poetry.lock"}):
                continue
            yield file.relative_to(folder).as_posix(), file


def fourway_paths(protocol, scratch=SCRATCH):
    suffix = protocol["candidateRevision"][:12]
    return (scratch / f'{protocol["id"]}-run-{suffix}', scratch / f'{protocol["id"]}-stage-{suffix}')


def local_file(root, relative):
    file = root / relative
    return file if file.is_file() and not file.is_symlink() and file.resolve().is_relative_to(root.resolve()) else None


def receipt_materials(root: Path, item: str, prefix: str):
    if not re.fullmatch(r"[\w-]+", item, re.ASCII):
        raise ValueError(f"Unexpected case ID: {item}")
    receipt = local_file(root, f"{item}.json")
    if receipt is None:
        raise ValueError(f"Missing case receipt: {item}")
    case = json.loads(receipt.read_bytes())
    if case.get("run") != item:
        raise ValueError(f"Case receipt belongs to another run: {item}")
    yield f"{prefix}/receipts/{item}.json", receipt

    # A controller failure can preserve a metered process before it writes the session summary.
    roles = set(case.get("sessions") or {})
    for meter in (case.get("usage") or {}).get("sessions", []):
        roles.update(meter.get("processes", []))
    if case.get("status") == "completed" and not roles:
        raise ValueError(f"Completed case has no declared session: {item}")
    for role in sorted(roles):
        if not re.fullmatch(r"[A-Za-z][A-Za-z0-9_-]*", role):
            raise ValueError(f"Unexpected role name in {item}: {role}")
        trace = local_file(root, Path("private-receipts") / item / f"{role}.events.jsonl")
        if trace is None:
            raise ValueError(f"Missing declared role trace: {item}/{role}")
        yield f"{prefix}/events/{item}/{role}.events.jsonl", trace


def fourway_materials(protocol, run_root, stage, replay_summary=None):
    if stage.is_symlink() or run_root.is_symlink():
        raise ValueError("Four-way stage or result root must not be a symlink")
    readiness_file = local_file(stage, "four-readiness.json")
    if readiness_file:
        readiness = json.loads(readiness_file.read_text(encoding="utf-8"))
        if readiness.get("candidate", {}).get("revision") != protocol["candidateRevision"]:
            raise ValueError("Four-way candidate preflight does not match the pinned commit")
        tree_hash = readiness.get("candidate", {}).get("filesSha256", "")
        if not re.fullmatch(r"[0-9a-f]{64}", tree_hash):
            raise ValueError("Four-way candidate preflight has no valid source tree hash")
        yield "four-way/candidate-preflight/four-readiness.json", readiness_file
        expected_events = readiness.get("noModelHookProbe", {}).get("eventsSha256")
        events = local_file(stage, Path("rehearsal/candidate-receipts/worker.events.jsonl"))
        if not isinstance(expected_events, str) or not re.fullmatch(r"[0-9a-f]{64}", expected_events) or not events:
            raise ValueError("Pinned candidate preflight event trace is missing")
        if hashlib.sha256(events.read_bytes()).hexdigest() != expected_events:
            raise ValueError("Candidate preflight event trace hash differs from its readiness receipt")
        yield "four-way/candidate-preflight/worker.events.jsonl", events

    progress_file = local_file(run_root, "progress.json")
    if not progress_file:
        return
    if not readiness_file:
        raise ValueError("Four-way results exist without their candidate preflight receipt")
    progress = json.loads(progress_file.read_text(encoding="utf-8"))
    if progress.get("id") != run_root.name or progress.get("candidate", {}).get("revision") != protocol["candidateRevision"]:
        raise ValueError("Four-way run progress does not match the pinned candidate and run ID")
    if progress["candidate"].get("filesSha256") != tree_hash:
        raise ValueError("Four-way run and preflight have different candidate source hashes")
    if not progress.get("ended") or progress.get("active") or progress.get("public", {}).get("status") not in {"completed", "skipped"} or progress.get("public", {}).get("active"):
        raise ValueError("Four-way campaign has not reached a terminal public decision")
    yield "four-way/progress.json", progress_file
    run_pattern = re.compile(r"^r1-(?:" + "|".join(map(re.escape, protocol["conditions"])) + r")-(?:" +
                             "|".join(map(re.escape, protocol["arms"])) + r")$")
    completed = progress.get("completed", [])
    if len(completed) != len(set(completed)) or any(not isinstance(item, str) or not run_pattern.fullmatch(item) for item in completed):
        raise ValueError("Four-way completed receipt list contains a duplicate or unexpected ID")
    for item in completed:
        yield from receipt_materials(run_root, item, "four-way/custom")
        work = run_root / item / "repo"
        for rel, source in submitted(work, run_root):
            yield f"four-way/custom/submissions/{item}/{rel}", source

    public = progress.get("public") or {}
    public_root = run_root / "public"
    if public.get("completed") and (public_root.is_symlink() or not public_root.resolve().is_relative_to(run_root.resolve())):
        raise ValueError("Public cases are outside the four-way campaign")
    for item in public.get("completed", []):
        if not isinstance(item, str) or Path(item).name != item or item not in {
                f"dag_execution-1-{arm}" for arm in protocol["arms"]}:
            raise ValueError("Four-way public receipt list contains an unexpected ID")
        yield from receipt_materials(public_root, item, "four-way/public")
        grade = local_file(run_root, Path("public") / "grades" / f"{item}.json")
        arm = item.removeprefix("dag_execution-1-")
        evidence = local_file(run_root, Path("public") / f"grade-evidence-{arm}.json")
        snapshot = run_root / "public" / "snapshots" / item
        if public.get("valid") or public.get(arm, {}).get("gradeValid"):
            if not grade or not evidence or not snapshot.is_dir() or snapshot.is_symlink():
                raise ValueError(f"Graded public case is missing its grade, evidence or snapshot: {item}")
        if grade:
            yield f"four-way/public/grades/{item}.json", grade
        if evidence:
            yield f"four-way/public/grades/{item}-evidence.json", evidence
        replay = local_file(public_root, Path("replays") / f"{item}.json")
        if replay:
            yield f"four-way/public/replays/{item}.json", replay
        for rel, source in submitted(snapshot, run_root):
            yield f"four-way/public/snapshots/{item}/{rel}", source
    if replay_summary and replay_summary.is_file():
        report = json.loads(replay_summary.read_bytes())
        if (report.get("run") != run_root.name or report.get("candidate") != protocol["candidateRevision"]
                or report.get("decision") != public["status"] or set(report["arms"]) != set(protocol["arms"])):
            raise ValueError("Public replay summary belongs to another run")
        for arm, row in report["arms"].items():
            if row.get("status") in {"matched", "mismatch"}:
                item = f"dag_execution-1-{arm}"
                for group, field in (("grades", "originalGradeSha256"), ("replays", "replayGradeSha256")):
                    receipt = local_file(public_root, Path(group) / f"{item}.json")
                    if item not in public.get("completed", []) or not receipt or hashlib.sha256(receipt.read_bytes()).hexdigest() != row[field]:
                        raise ValueError(f"Public replay summary hash differs for {item}/{group}")
        yield "four-way/public/public-replay.json", replay_summary


def phase_summary(protocol, scratch=SCRATCH):
    names = (PRIMARY, OFFICIAL, QUEUED, PRIMARY + "-continuation")
    phases = {}
    for name in names:
        file = scratch / name / "progress.json"
        row = json.loads(file.read_text(encoding="utf-8")) if file.is_file() else None
        phases[name] = {"present": row is not None, "ended": bool(row and row.get("ended")),
                        "gradesFinished": bool(row and row.get("gradesFinished")),
                        "completed": len(row.get("completed", [])) if row else 0}
    run_root, stage = fourway_paths(protocol, scratch)
    progress_file = run_root / "progress.json"
    run = json.loads(progress_file.read_text(encoding="utf-8")) if progress_file.is_file() else None
    ready_file = stage / "four-readiness.json"
    readiness = json.loads(ready_file.read_text(encoding="utf-8")) if ready_file.is_file() else None
    phases["four-way"] = {"present": run is not None, "ended": bool(run and run.get("ended")),
                           "candidateRevision": protocol["candidateRevision"],
                           "candidateTreeSha256": (readiness or {}).get("candidate", {}).get("filesSha256"),
                           "preflightPresent": readiness is not None,
                           "customReceipts": len(run.get("completed", [])) if run else 0,
                           "publicStatus": (run or {}).get("public", {}).get("status"),
                           "publicValid": (run or {}).get("public", {}).get("valid")}
    return phases


def materials():
    for name in (PRIMARY, OFFICIAL, QUEUED, PRIMARY + "-continuation"):
        folder = SCRATCH / name
        progress = folder / "progress.json"
        if not progress.is_file():
            continue
        yield f"{name}/progress.json", progress
        for item in json.loads(progress.read_text())["completed"]:
            yield from receipt_materials(folder, item, name)
            if name == OFFICIAL:
                for group in ("grades", "replays", "same-grader"):
                    grade = folder / group / f"{item}.json"
                    if grade.is_file():
                        yield f"{name}/{group}/{item}.json", grade
                work = folder / "snapshots" / item
            else:
                work = folder / item / "repo"
            for rel, source in submitted(work, folder):
                yield f"{name}/submissions/{item}/{rel}", source
    for file in ("manifest.json", "controls.json"):
        yield f"official-inputs/{file}", SCRATCH / f"{OFFICIAL}-inputs" / file
    if FOUR_PROTOCOL_FILE.is_file():
        protocol = json.loads(FOUR_PROTOCOL_FILE.read_text(encoding="utf-8"))
        yield "four-way/four-protocol.json", FOUR_PROTOCOL_FILE
        run_root, stage = fourway_paths(protocol)
        yield from fourway_materials(protocol, run_root, stage, FOUR_PROTOCOL_FILE.with_name("public-replay.json"))


def verify_archive(archive_path):
    with zipfile.ZipFile(archive_path) as archive:
        names = archive.namelist()
        if len(names) != len(set(names)) or "manifest.json" not in names:
            raise ValueError("Archive has duplicate entries or no manifest")
        if archive.testzip():
            raise ValueError("Archive CRC failed")
        manifest = json.loads(archive.read("manifest.json"))
        if set(names) != set(manifest) | {"manifest.json"}:
            raise ValueError("Archive members differ from the manifest")
        for name, entry in manifest.items():
            parts = Path(name).parts
            if Path(name).is_absolute() or ".." in parts or any(part.lower() in EXCLUDE for part in parts):
                raise ValueError(f"Archive contains an excluded or unsafe path: {name}")
            data = archive.read(name)
            if len(data) != entry["bytes"] or hashlib.sha256(data).hexdigest() != entry["sha256"]:
                raise ValueError(f"Archive hash or byte count differs for {name}")
    return len(manifest)


def archived(out, name, data):
    info = zipfile.ZipInfo(name, (1980, 1, 1, 0, 0, 0))
    info.compress_type = zipfile.ZIP_DEFLATED
    out.writestr(info, data)


def build():
    target = HERE.parents[1] / "private/study8-evidence.zip"
    target.parent.mkdir(exist_ok=True)
    with tempfile.NamedTemporaryFile(dir=target.parent, delete=False) as temp:
        staging = Path(temp.name)
    hashes = {}
    try:
        with zipfile.ZipFile(staging, "w") as out:
            for name, file in sorted(materials()):
                if name in hashes:
                    raise ValueError(f"Duplicate archive entry {name}")
                data = file.read_bytes()
                hashes[name] = {"bytes": len(data), "sha256": hashlib.sha256(data).hexdigest()}
                archived(out, name, data)
            archived(out, "manifest.json", json.dumps(hashes, sort_keys=True, indent=2).encode())
        verify_archive(staging)
        staging.replace(target)
    finally:
        staging.unlink(missing_ok=True)
    result = {"relativeToWorktree": "private/study8-evidence.zip", "entriesBeforeManifest": len(hashes),
              "sizeBytes": target.stat().st_size, "sha256": hashlib.sha256(target.read_bytes()).hexdigest(),
              "phases": phase_summary(json.loads(FOUR_PROTOCOL_FILE.read_text(encoding="utf-8"))) if FOUR_PROTOCOL_FILE.is_file() else {},
              "hashing": "manifest.json stores SHA-256 and byte count for every archived member. The candidate tree hash and commit come from four-readiness.json; public controls and canonical reference-grade hashes are pinned in four-protocol.json.",
              "contents": "Filtered submissions, original and four-way receipts, public grades and snapshots, role event traces, candidate preflight summary and hashes, official grade summaries, input manifest and grader controls. No participant home, credentials or profile tree is archived."}
    (HERE / "evidence-index.json").write_text(json.dumps(result, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(result))


if __name__ == "__main__":
    build()
