"""Save submitted source, per-case receipts and official grade summaries in a local archive."""

import hashlib
import json
import os
import tempfile
import zipfile
from pathlib import Path


HERE = Path(__file__).resolve().parent
SCRATCH = Path("C:/tmp/h6")
PRIMARY = json.loads((HERE / "protocol.json").read_text())["id"]
OFFICIAL = json.loads((HERE / "slop.json").read_text())["id"]
QUEUED = json.loads((HERE / "queued.json").read_text())["id"]
EXCLUDE = {".git", ".claude", ".superpowers", ".venv", ".pytest_cache", ".mypy_cache",
           ".ruff_cache", "__pycache__", ".ids", "node_modules", "files"}
SOURCE = {".py", ".js", ".cjs", ".mjs", ".ts", ".sh", ".ps1", ".sql", ".toml", ".md", ".yaml", ".yml",
          ".json", ".jsonl", ".csv", ".tsv", ".ini", ".cfg", ".txt", ".xml"}


def submitted(folder):
    if not folder.is_dir() or folder.is_symlink():
        return
    base = folder.resolve()
    def report_error(error):
        raise error
    for parent, dirs, names in os.walk(folder, followlinks=False, onerror=report_error):
        parent = Path(parent)
        dirs[:] = [d for d in sorted(dirs) if d not in EXCLUDE and not (parent / d).is_symlink()
                   and (parent / d).resolve().is_relative_to(base)]
        for name in sorted(names):
            file = parent / name
            if file.is_symlink() or not file.resolve().is_relative_to(base) or (file.suffix.lower() not in SOURCE and name not in {"uv.lock", "poetry.lock"}):
                continue
            yield file.relative_to(folder).as_posix(), file


def materials():
    for name in (PRIMARY, OFFICIAL, QUEUED, PRIMARY + "-continuation"):
        folder = SCRATCH / name
        progress = folder / "progress.json"
        if not progress.is_file():
            continue
        yield f"{name}/progress.json", progress
        for item in json.loads(progress.read_text())["completed"]:
            receipt = folder / f"{item}.json"
            yield f"{name}/receipts/{item}.json", receipt
            if name == OFFICIAL:
                for group in ("grades", "replays", "same-grader"):
                    grade = folder / group / f"{item}.json"
                    if grade.is_file():
                        yield f"{name}/{group}/{item}.json", grade
                work = folder / "snapshots" / item
            else:
                work = folder / item / "repo"
            for rel, source in submitted(work):
                yield f"{name}/submissions/{item}/{rel}", source
    for file in ("manifest.json", "controls.json"):
        yield f"official-inputs/{file}", SCRATCH / f"{OFFICIAL}-inputs" / file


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
        with zipfile.ZipFile(staging) as check:
            if check.testzip():
                raise ValueError("Archive CRC failed")
        staging.replace(target)
    finally:
        staging.unlink(missing_ok=True)
    result = {"relativeToWorktree": "private/study8-evidence.zip", "entriesBeforeManifest": len(hashes),
              "sizeBytes": target.stat().st_size, "sha256": hashlib.sha256(target.read_bytes()).hexdigest(),
              "contents": "Submitted source and tests, native case receipts, official grade and replay summaries, input manifest and grader controls."}
    (HERE / "evidence-index.json").write_text(json.dumps(result, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(result))


if __name__ == "__main__":
    build()
