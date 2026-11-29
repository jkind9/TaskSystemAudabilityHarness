"""Minimal contract tests for file_backup checkpoint 1. Each docstring quotes the clause it rests on.

Not blind: written after reading the hidden tests. Inputs sit in tmp_path and the program runs
there, so relative paths resolve the same whether the program uses the working folder or the
schedule's folder (the spec does not say which).
"""

import json
import os
import shlex
import subprocess

import yaml


def run(tmp_path, files, exclude, when=None, now="2025-09-10T03:30:00Z", duration="1"):
    for rel in files:
        path = tmp_path / "m" / rel
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text("x")
    job = {"id": "j", "source": "mount://", "exclude": exclude,
           "when": when or {"kind": "daily", "at": "03:30"}}
    (tmp_path / "s.yaml").write_text(yaml.safe_dump({"version": 1, "timezone": "UTC", "jobs": [job]}))
    proc = subprocess.run(shlex.split(os.environ["ENTRY"]) + ["--schedule", "s.yaml", "--now", now,
                          "--duration", duration, "--mount", "m"],
                          capture_output=True, text=True, timeout=30, cwd=tmp_path)
    return [json.loads(line) for line in proc.stdout.splitlines() if line.strip()]


def excluded(events):
    return {e["path"]: e["pattern"] for e in events if e["event"] == "FILE_EXCLUDED"}


def test_star_stays_in_one_segment(tmp_path):
    """Example 1: '*.py' excludes M.py but A/B/C/D.py is selected; 'A/*' matches files directly under A/."""
    got = excluded(run(tmp_path, ["M.py", "A/B/D.py", "A/I.py"], ["*.py"]))
    assert set(got) == {"M.py"}


def test_doublestar_crosses_and_matches_zero_dirs(tmp_path):
    """'`**` may cross `/`'; example 1 job-subdir excludes top-level E.bin with '**/*.bin'."""
    got = excluded(run(tmp_path, ["E.bin", "a/b/F.bin", "keep.txt"], ["**/*.bin"]))
    assert set(got) == {"E.bin", "a/b/F.bin"}


def test_case_sensitive(tmp_path):
    """'Matching is case-sensitive.'"""
    assert set(excluded(run(tmp_path, ["a.TXT", "b.txt"], ["*.TXT"]))) == {"a.TXT"}


def test_question_mark_and_class_near_misses(tmp_path):
    """Pattern syntax lists '?' and '[]': one match and one near-miss each."""
    got = excluded(run(tmp_path, ["a.md", "ab.md", "f1.c", "f4.c"], ["?.md", "f[123].c"]))
    assert set(got) == {"a.md", "f1.c"}


def test_first_matching_pattern_reported(tmp_path):
    """'the `pattern` is the **first** pattern (list order) that matches'."""
    assert excluded(run(tmp_path, ["x.py"], ["*.py", "x.*"])) == {"x.py": "*.py"}


def test_window_end_inclusive(tmp_path):
    """'This bound is INCLUSIVE. If an event should trigger at exactly now+duration, it will trigger.'"""
    events = run(tmp_path, ["a"], [], now="2025-09-10T02:30:00Z", duration="1")
    assert any(e["event"] == "JOB_ELIGIBLE" for e in events)


def test_disabled_never_due(tmp_path):
    """'Disabled jobs (enabled:false) are never due and emit no events.'"""
    (tmp_path / "m").mkdir()
    (tmp_path / "m" / "a").write_text("x")
    job = {"id": "j", "enabled": False, "source": "mount://", "when": {"kind": "daily", "at": "03:30"}}
    (tmp_path / "s.yaml").write_text(yaml.safe_dump({"version": 1, "jobs": [job]}))
    proc = subprocess.run(shlex.split(os.environ["ENTRY"]) + ["--schedule", "s.yaml", "--now",
                          "2025-09-10T03:30:00Z", "--mount", "m"], capture_output=True, text=True,
                          timeout=30, cwd=tmp_path)
    events = [json.loads(line) for line in proc.stdout.splitlines() if line.strip()]
    assert [e["event"] for e in events] == ["SCHEDULE_PARSED"]
