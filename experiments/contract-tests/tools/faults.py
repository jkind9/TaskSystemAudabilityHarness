"""Seeded single-behaviour faults in the checkpoint 1 references, and the builder that applies them.

Each fault replaces one exact text span (it must occur exactly once). `spec` says how the public
checkpoint 1 spec covers the behaviour the fault breaks:
  stated   - a rule or example fixes the behaviour;
  inferred - the spec names the outcome (an error code, a field) but not the exact trigger or value;
  unstated - only the hidden grader fixes it.
Usage: faults.py build   (writes faults/<problem>/<id>/, replacing any earlier build)
"""

import shutil
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from common import HERE, reference  # noqa: E402

OUT = HERE / "faults"

ETL_PIPE = "etl_pipeline_core/pipeline.py"
ETL_VAL = "etl_pipeline_core/validator.py"
BK_EXEC = "scheduler/executor.py"
CFG = "synth_configs.py"

FAULTS = [
    # ETL pipeline
    ("etl_pipeline", "E1_rename_missing_ok", "inferred", ETL_PIPE,
     "                if source_col not in available_columns:", "                if False:",
     "rename of a column absent from the dataset succeeds (Study 8: all three setups)"),
    ("etl_pipeline", "E2_blank_where_bad_expr", "inferred", ETL_VAL,
     '            "SCHEMA_VALIDATION_FAILED",\n            "filter.where must be a non-empty string",',
     '            "BAD_EXPR",\n            "filter.where must be a non-empty string",',
     "whitespace-only where gives BAD_EXPR instead of SCHEMA_VALIDATION_FAILED (Study 8: stock, superpowers)"),
    ("etl_pipeline", "E3_blank_where_ok", "stated", ETL_VAL,
     "    if not isinstance(where, str) or not where.strip():",
     "    if not isinstance(where, str):",
     "whitespace-only where is accepted (rule 9: empty after trim is invalid)"),
    ("etl_pipeline", "E4_rename_target_untracked", "inferred", ETL_PIPE,
     "                available_columns.add(target_col)", "                pass",
     "a column created by rename is reported missing by a later select"),
    ("etl_pipeline", "E5_map_key_order", "stated", ETL_VAL,
     '    return {"op": op, "as": alias.strip(), "expr": trimmed_expr}',
     '    return {"op": op, "expr": trimmed_expr, "as": alias.strip()}',
     "map step keys not alphabetical after op (rule 7)"),
    ("etl_pipeline", "E6_limit_negative_ok", "stated", ETL_VAL,
     "isinstance(n_value, bool) or n_value < 0:", "isinstance(n_value, bool):",
     "limit accepts n < 0 (spec: integer >= 0)"),
    ("etl_pipeline", "E7_empty_dataset_checked", "stated", ETL_PIPE,
     "    if dataset:\n        _validate_column_references(normalized_steps, dataset)",
     "    _validate_column_references(normalized_steps, dataset or [{}])",
     "column checks run on an empty dataset, so example 1 (select on []) errors"),
    ("etl_pipeline", "E8_from_to_untrimmed", "stated", ETL_VAL,
     "        mapping = {from_value.strip(): to_value.strip()}", "        mapping = {from_value: to_value}",
     "rename from/to are not trimmed before conversion (rule 4)"),
    # File backup
    ("file_backup", "B1_whole_path_fnmatch", "stated", BK_EXEC,
     "    pattern_parts = _get_pattern_parts(pattern)\n",
     "    return fnmatch.fnmatchcase('/'.join(path_parts), pattern)\n",
     "naive fnmatch on the whole path: * crosses / and **/ needs a directory"),
    ("file_backup", "B2_case_insensitive", "stated", BK_EXEC,
     "        if fnmatch.fnmatchcase(path_parts[si], token):",
     "        if fnmatch.fnmatchcase(path_parts[si].lower(), token.lower()):",
     "matching ignores case (spec: case-sensitive)"),
    ("file_backup", "B3_doublestar_needs_dir", "stated", BK_EXEC,
     "            if _match(pi + 1, si):\n                return True",
     "            if si < len(path_parts) and _match(pi + 1, si + 1):\n                return True",
     "**/ must match at least one directory, so **/*.bin misses a top-level E.bin (example 1)"),
    ("file_backup", "B4_question_any_run", "stated", BK_EXEC,
     "        if fnmatch.fnmatchcase(path_parts[si], token):",
     "        if fnmatch.fnmatchcase(path_parts[si], token.replace('?', '*')):",
     "? matches any run of characters"),
    ("file_backup", "B5_class_literal", "stated", BK_EXEC,
     "        if fnmatch.fnmatchcase(path_parts[si], token):",
     "        if fnmatch.fnmatchcase(path_parts[si], token.replace('[', '[[]')):",
     "character classes are matched literally"),
    ("file_backup", "B6_last_pattern_reported", "stated", BK_EXEC,
     "    for pattern in patterns:\n        if _pattern_matches(pattern, path_parts):",
     "    for pattern in reversed(patterns):\n        if _pattern_matches(pattern, path_parts):",
     "FILE_EXCLUDED reports the last matching pattern, not the first"),
    ("file_backup", "B7_window_end_exclusive", "stated", BK_EXEC,
     "        if now_utc <= candidate_utc <= window_end_utc:\n            due_locals.append",
     "        if now_utc <= candidate_utc < window_end_utc:\n            due_locals.append",
     "a daily trigger exactly at now+duration is skipped (spec: inclusive)"),
    ("file_backup", "B8_mount_from_cwd", "unstated", "backup_scheduler.py",
     "        mount_root = (schedule_path.parent / mount_input).resolve()",
     "        mount_root = mount_input.resolve()",
     "relative --mount resolved against the working folder, not the schedule's folder (Study 8: all three)"),
    ("file_backup", "B9_now_local_is_now", "unstated", BK_EXEC,
     "        due_map[job.job_id] = [_format_local(due_local) for due_local in due_locals]",
     "        due_map[job.job_id] = [_format_local(now_utc.astimezone(schedule.timezone))] if due_locals else []",
     "JOB_ELIGIBLE reports --now once per window, not each trigger time (Study 8: stock, deployed)"),
    ("file_backup", "B10_disabled_runs", "stated", BK_EXEC,
     "    if not job.enabled:\n        return []\n", "",
     "disabled jobs still run"),
    # Layered config
    ("layered_config_synthesizer", "C1_defaults_fill_only", "stated", CFG,
     '        (defaults_data, "defaults.yaml"),\n    ]', "    ]",
     "defaults.yaml only fills missing top-level sections, so a nested default is lost (Study 8: all three)"),
    ("layered_config_synthesizer", "C2_shallow_nested", "stated", CFG,
     "            return self._merge_dicts(existing, incoming, path, source)",
     "            return self._merge_dicts(existing, incoming, path, source) if not path else copy.deepcopy(incoming)",
     "sections merge one level deep; a nested map replaces the lower one whole"),
    ("layered_config_synthesizer", "C3_arrays_concat", "stated", CFG,
     '        if existing_type == "array" and incoming_type == "array":\n            clone = copy.deepcopy(incoming)',
     '        if existing_type == "array" and incoming_type == "array":\n            clone = copy.deepcopy(existing) + copy.deepcopy(incoming)',
     "arrays are concatenated instead of replaced"),
    ("layered_config_synthesizer", "C4_warn_same_type", "stated", CFG,
     "        if existing_type != incoming_type:\n            loser",
     "        if True:\n            loser",
     "same-type overwrites also produce CONFLICT warnings"),
    ("layered_config_synthesizer", "C5_flags_below_run", "stated", CFG,
     '    if run_exists:\n        layers.append((run_data, "run.yaml"))\n    if flags_data is not None:\n        layers.append((flags_data, "flags.json"))',
     '    if flags_data is not None:\n        layers.append((flags_data, "flags.json"))\n    if run_exists:\n        layers.append((run_data, "run.yaml"))',
     "run.yaml beats flags.json"),
    ("layered_config_synthesizer", "C6_blank_name_ok", "stated", CFG,
     "        or not experiment_name.strip()\n    ):",
     "        or not experiment_name\n    ):",
     "a whitespace-only experiment_name is accepted"),
    ("layered_config_synthesizer", "C7_missing_flags_error", "stated", CFG,
     "def load_flags_file(path: str) -> dict[str, Any] | None:\n    if not os.path.exists(path):\n        return {}",
     "def load_flags_file(path: str) -> dict[str, Any] | None:\n    if not os.path.exists(path):\n        raise SynthConfigError(\"MISSING_FILE\", \"flags.json missing\")",
     "a missing flags.json is an error (spec: may be missing)"),
    ("layered_config_synthesizer", "C8_nested_unsorted", "stated", CFG,
     "        spec, ensure_ascii=False, sort_keys=True, separators=(\",\", \":\")",
     "        dict(sorted(spec.items())), ensure_ascii=False, separators=(\",\", \":\")",
     "only top-level keys are sorted"),
]

# The same behaviours broken again in the checkpoint 2 references: what a kept checkpoint 1 suite
# should catch if a later change reintroduces the fault. Ids end in _cp2.
_BY_ID = {f[1]: f for f in FAULTS}
FAULTS_CP2 = [_BY_ID[fid][:1] + (fid + "_cp2",) + _BY_ID[fid][2:] for fid in (
    "E6_limit_negative_ok", "B1_whole_path_fnmatch", "B3_doublestar_needs_dir", "B6_last_pattern_reported",
    "C1_defaults_fill_only", "C2_shallow_nested", "C4_warn_same_type")] + [
    ("etl_pipeline", "E1_rename_missing_ok_cp2", "inferred", "etl_pipeline_core/executor.py",
     "            if source not in original:", "            if False:",
     "rename of an absent column succeeds (checkpoint 2 checks it in the executor)"),
]


def build():
    if OUT.exists():
        shutil.rmtree(OUT)
    for checkpoint, faults in ((1, FAULTS), (2, FAULTS_CP2)):
        for problem, fid, _spec, rel, old, new, _what in faults:
            dest = OUT / problem / fid
            shutil.copytree(reference(problem, checkpoint), dest, ignore=shutil.ignore_patterns("tests", "__pycache__"))
            target = dest / rel
            text = target.read_text()
            if text.count(old) != 1:
                raise SystemExit(f"{fid}: expected one match in {rel}, found {text.count(old)}")
            target.write_text(text.replace(old, new))
    print(f"built {len(FAULTS)} + {len(FAULTS_CP2)} faults in {OUT}")


if __name__ == "__main__" and sys.argv[1:] == ["build"]:
    build()
