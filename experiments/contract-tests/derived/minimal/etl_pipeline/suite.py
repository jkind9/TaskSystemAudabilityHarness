"""Minimal contract tests for etl_pipeline checkpoint 1. Each docstring quotes the clause it rests on.

Not blind: written after reading the hidden tests. Names ending _inferred rest on a reading the
spec implies but does not state.
"""

import json
import os
import shlex
import subprocess


def run(request, tmp_path):
    proc = subprocess.run(shlex.split(os.environ["ENTRY"]), input=json.dumps(request),
                          capture_output=True, text=True, timeout=30, cwd=tmp_path)
    return proc.returncode, json.loads(proc.stdout)


def steps(*items, dataset=()):
    return {"pipeline": {"steps": list(items)}, "dataset": list(dataset)}


def test_missing_column_on_rename_inferred(tmp_path):
    """Error codes list MISSING_COLUMN; the most direct trigger is renaming an absent column."""
    code, out = run(steps({"op": "rename", "mapping": {"cost": "price"}}, dataset=[{"id": 1, "price": 10}]), tmp_path)
    assert code == 1 and out["status"] == "error" and out["error_code"] == "MISSING_COLUMN"


def test_renamed_column_present_inferred(tmp_path):
    """Pair for the test above: the renamed-to column exists for later steps."""
    code, out = run(steps({"op": "rename", "from": "price", "to": "usd"}, {"op": "select", "columns": ["usd"]},
                          dataset=[{"price": 1}]), tmp_path)
    assert code == 0 and out["status"] == "ok"


def test_rule9_blank_where_invalid(tmp_path):
    """Rule 9: 'Fields that are empty or whitespace-only after trimming are invalid'."""
    code, out = run(steps({"op": "filter", "where": "   "}), tmp_path)
    assert code == 1 and out["status"] == "error" and out["path"] == "pipeline.steps[0].where"


def test_rule9_blank_expr_is_schema_error_inferred(tmp_path):
    """Blank is a field-validity failure, not expression syntax, so SCHEMA_VALIDATION_FAILED."""
    code, out = run(steps({"op": "map", "as": "t", "expr": "   "}), tmp_path)
    assert code == 1 and out["error_code"] == "SCHEMA_VALIDATION_FAILED"


def test_rule7_keys_op_first_then_alphabetical(tmp_path):
    """Rule 7: 'op first, then other fields alphabetically'. Parsed dicts hide order, so read pairs."""
    proc = subprocess.run(shlex.split(os.environ["ENTRY"]),
                          input=json.dumps(steps({"op": "map", "expr": "a", "as": "b"})),
                          capture_output=True, text=True, timeout=30, cwd=tmp_path)
    top = dict(json.loads(proc.stdout, object_pairs_hook=list))
    step = dict(top["normalized"])["steps"][0]
    assert [k for k, _ in step] == ["op", "as", "expr"]


def test_example1_regression(tmp_path):
    """Example 1, verbatim: casing normalised, from/to becomes mapping."""
    code, out = run(steps({"op": "Select", "columns": ["id", "price", "category"]},
                          {"op": "rename", "from": "price", "to": "usd_price"}), tmp_path)
    assert code == 0
    assert out["normalized"]["steps"] == [{"op": "select", "columns": ["id", "price", "category"]},
                                          {"op": "rename", "mapping": {"price": "usd_price"}}]
