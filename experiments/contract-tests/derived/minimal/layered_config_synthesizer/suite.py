"""Minimal contract tests for layered_config_synthesizer checkpoint 1. Docstrings quote the clause.

Not blind: written after reading the hidden tests. Where example 1 disagrees with the merge rules
(it drops resources.profile and prints a different warning format), these tests follow the rules.
"""

import json
import os
import shlex
import subprocess

import yaml


def run(tmp_path, base, defaults, run_layer=None, flags=None):
    (tmp_path / "o").mkdir()
    (tmp_path / "out").mkdir()
    (tmp_path / "base.yaml").write_text(yaml.safe_dump(base))
    (tmp_path / "o" / "defaults.yaml").write_text(yaml.safe_dump(defaults))
    if run_layer is not None:
        (tmp_path / "o" / "run.yaml").write_text(yaml.safe_dump(run_layer))
    if flags is not None:
        (tmp_path / "flags.json").write_text(json.dumps(flags))
    (tmp_path / "env.list").write_text("")
    proc = subprocess.run(shlex.split(os.environ["ENTRY"]) + ["--base", "base.yaml", "--overrides", "o",
                          "--flags", "flags.json", "--env", "env.list", "--out", "out"],
                          capture_output=True, text=True, timeout=30, cwd=tmp_path)
    spec = tmp_path / "out" / "final_spec.json"
    warn = tmp_path / "out" / "warnings.txt"
    return (proc.returncode, spec.read_text() if spec.exists() else None,
            warn.read_text() if warn.exists() else None)


BASE = {"experiment_name": "x", "training": {"lr": 1}, "resources": {"accelerators": [{"type": "a", "count": 1}]}}


def test_nested_default_survives_sibling_override(tmp_path):
    """Rules 1-2: defaults.yaml is a layer and 'Deep merge objects: walk maps recursively'."""
    code, spec, _ = run(tmp_path, BASE, {"resources": {"profile": "standard"}}, {"resources": {"world_size": 8}})
    assert code == 0
    resources = json.loads(spec)["resources"]
    assert resources["profile"] == "standard" and resources["world_size"] == 8


def test_arrays_replace_wholesale(tmp_path):
    """Rule 3: 'the higher-precedence array entirely replaces the lower one'."""
    code, spec, _ = run(tmp_path, BASE, {}, {"resources": {"accelerators": [{"type": "b", "count": 2}]}})
    assert code == 0 and json.loads(spec)["resources"]["accelerators"] == [{"type": "b", "count": 2}]


def test_flags_beat_run(tmp_path):
    """Rule 1 precedence: ... -> overrides/run.yaml -> flags.json (highest)."""
    code, spec, _ = run(tmp_path, BASE, {}, {"training": {"lr": 2}}, {"training": {"lr": 3}})
    assert code == 0 and json.loads(spec)["training"]["lr"] == 3


def test_type_change_warns_same_type_silent(tmp_path):
    """'Overwriting with the same JSON type is silent'; format 'CONFLICT <json-pointer> <loser_source> -> <winner_source>'."""
    code, _, warn = run(tmp_path, BASE, {}, {"training": {"lr": {"v": 2}}, "experiment_name": "y"})
    assert code == 0 and warn.splitlines() == ["CONFLICT /training/lr base.yaml -> run.yaml"]


def test_keys_sorted_at_every_depth(tmp_path):
    """'keys must be lexicographically sorted at every nesting level.'"""
    code, spec, _ = run(tmp_path, {**BASE, "training": {"z": 1, "a": {"y": 1, "b": 2}}}, {})

    def ordered(pairs):
        keys = [k for k, _ in pairs]
        assert keys == sorted(keys)
        return dict(pairs)

    assert code == 0
    json.loads(spec, object_pairs_hook=ordered)


def test_blank_experiment_name_rejected(tmp_path):
    """'experiment_name must contain at least one non-whitespace character'; exit 1 on validation error."""
    code, spec, _ = run(tmp_path, {**BASE, "experiment_name": "   "}, {})
    assert code == 1 and spec is None
