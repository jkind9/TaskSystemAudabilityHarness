"""Run a hidden backup case two ways: as the grader passes it, and with --mount made absolute.

The grader writes input files under a temp folder but runs the program from another folder,
so a relative --mount only works if the program resolves it against the schedule file.
Usage: probe_backup.py <case dir> <impl dir>...
"""

import json
import shlex
import subprocess
import sys
import tempfile
from pathlib import Path

import yaml

FILES = Path(__file__).resolve().parents[1] / "pinned/file_backup/files"


def write_inputs(root, items):
    for item in items:
        path = root / item["path"]
        path.parent.mkdir(parents=True, exist_ok=True)
        content = item.get("content", "")
        if item.get("file_type") == "yaml" and not isinstance(content, str):
            content = yaml.safe_dump(content, sort_keys=False)
        path.write_text(content if isinstance(content, str) else json.dumps(content))


def run(impl, case, absolute):
    spec = yaml.safe_load((case / "case.yaml").read_text())
    expected = [json.loads(l) for l in (case / "expected.jsonl").read_text().splitlines() if l.strip()]
    with tempfile.TemporaryDirectory() as tmp, tempfile.TemporaryDirectory() as elsewhere:
        root = Path(tmp)
        write_inputs(root, spec.get("input_files", []))
        names = {str(i["path"]) for i in spec.get("input_files", [])}
        args = []
        for tok in shlex.split(spec["arguments"]):
            tok = tok.replace("{{static:files}}", str(FILES))
            if tok in names or (absolute and (root / tok).is_dir()):
                tok = str(root / tok)
            args.append(tok)
        r = subprocess.run([sys.executable, str(Path(impl).resolve() / "backup_scheduler.py"), *args],
                           cwd=elsewhere, capture_output=True, text=True, timeout=30)
        got = [json.loads(l) for l in r.stdout.splitlines() if l.strip().startswith("{")]
        return r.returncode, got == expected, r.stderr.strip()[-200:]


def main():
    case, *impls = sys.argv[1:]
    for impl in impls:
        for absolute in (False, True):
            code, same, err = run(impl, Path(case), absolute)
            print(f"{Path(impl).name:40s} mount={'absolute' if absolute else 'as graded':9s} exit={code} matches={same} {err}")


if __name__ == "__main__":
    main()
