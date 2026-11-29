"""Shared helpers: run a pytest file against one implementation and read per-test outcomes."""

import os
import shutil
import subprocess
import sys
import tempfile
import xml.etree.ElementTree as ET
from pathlib import Path

HERE = Path(__file__).resolve().parents[1]
PINNED = HERE / "pinned"
ENTRY = {"etl_pipeline": "etl_pipeline.py", "file_backup": "backup_scheduler.py",
         "layered_config_synthesizer": "synth_configs.py"}


def reference(problem, checkpoint):
    return PINNED / problem / "solutions" / f"checkpoint_{checkpoint}"


def entry_command(problem, impl):
    return f"{sys.executable} {Path(impl).resolve() / ENTRY[problem]}"


def outcomes(junit):
    """Map test id -> 'pass' | 'fail' | 'skip' from a junit XML file."""
    result = {}
    for case in ET.parse(junit).getroot().iter("testcase"):
        name = case.get("name")
        if case.find("skipped") is not None:
            result[name] = "skip"
        elif case.find("failure") is not None or case.find("error") is not None:
            result[name] = "fail"
        else:
            result[name] = "pass"
    return result


def run_pytest(test_file, env_extra, args=(), cwd=None, timeout=600):
    """Run one pytest file once; returns (per-test outcomes, collection error text or '')."""
    with tempfile.TemporaryDirectory() as tmp:
        junit = Path(tmp) / "junit.xml"
        env = {**os.environ, "PYTHONDONTWRITEBYTECODE": "1", **env_extra}
        cmd = [sys.executable, "-m", "pytest", "-q", "-p", "no:cacheprovider", "--tb=no",
               "-o", "addopts=", f"--junitxml={junit}", str(test_file), *args]
        proc = subprocess.run(cmd, cwd=cwd or tmp, env=env, capture_output=True, text=True,
                              timeout=timeout)
        if not junit.exists():
            return {}, (proc.stdout + proc.stderr)[-800:]
        found = outcomes(junit)
        error = "" if found else (proc.stdout + proc.stderr)[-800:]
        return found, error


def hidden_grade(problem, checkpoint, impl):
    """Run the pinned hidden tests for one checkpoint the way the official runner lays them out."""
    with tempfile.TemporaryDirectory() as tmp:
        tests = Path(tmp) / "tests"
        shutil.copytree(PINNED / problem / "tests", tests)
        if problem == "file_backup":
            shutil.copytree(PINNED / problem / "files", tests / "assets" / "files")
        # The official runner starts the program from its workspace; a copy keeps the snapshot clean.
        work = Path(tmp) / "work"
        shutil.copytree(impl, work)
        found = {}
        for cp in range(1, checkpoint + 1):
            got, error = run_pytest(tests / f"test_checkpoint_{cp}.py", {},
                                    ["--entrypoint", entry_command(problem, work),
                                     "--checkpoint", f"checkpoint_{checkpoint}"],
                                    cwd=work)
            if error:
                raise RuntimeError(error)
            found.update({f"checkpoint_{cp}/{k}": v for k, v in got.items()})
        return found
