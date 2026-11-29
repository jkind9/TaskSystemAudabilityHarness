Unspecified:

- **Defaults vs. base precedence:** Load order says `defaults.yaml` overrides `base.yaml`, but the injection rule says defaults "should not override user-provided keys." I followed load order (R8 tests `defaults` beating `base`).
- **Warning line format:** The Validation section gives `CONFLICT <json-pointer> <description>`, while the Canonicalization section gives `CONFLICT <json-pointer> <loser_source> -> <winner_source>`. I asserted the second.
- **Empty `warnings.txt`:** The spec allows both zero bytes and a single newline. R19 accepts either (`strip() == ""`).
- **Example 1 disagreements:** The printed `final_spec.json` omits `resources.profile`, which the deep-merge rule keeps. Its `warnings.txt` lists a same-type string overwrite, which the rules call silent. I tested the rules, not the example output.
- **Duplicate `--out`:** The invocation section says the last occurrence wins, while the error table lists duplicate `--out` as `INVALID_INPUT`. Not tested.
- **Other missing inputs:** Behaviour for a missing `env.list` is not stated. Missing `--env`, `--flags`, `--overrides` or `--out` flags are not tested because the spec says all flags are always provided.
- **Empty YAML as a layer:** Whether an empty `run.yaml` or `defaults.yaml` counts as a null layer (and so triggers a conflict or `INVALID_STRUCTURE`) is not stated.
- **Error codes for other validation failures:** Codes are not given for wrong types on validated fields (`experiment_name` as a number, `training` as a scalar, `resources.accelerators` as a string, `profile` as a non-string, accelerator elements that are not objects or lack `type`). Also not stated: whether an empty-string `experiment_name` is `MISSING_KEY` or `INVALID_VALUE`.
- **Output on other error exits:** The spec asserts no files in `out/` only for the `MISSING_KEY` example, so I checked that case alone.
- **Null over object:** Whether a JSON `null` overwriting an object counts as a type conflict (and so produces a warning) is not stated.
- **JSON pointer escaping:** How `/` and `~` inside keys are escaped in pointers is not stated; no test uses such keys.
- **`flags.json` top-level type:** Behaviour when `flags.json` is valid JSON but not an object (for example an array) is not stated.
- **Unreadable base:** A `base.yaml` that exists but cannot be read (permissions) is not tested.
- **Multiple simultaneous errors:** Which error wins when several apply is not stated; each test isolates one error.
- **Patterns (rule 7):** The spec has no regex-style patterns. The only pattern-like rules are the CONFLICT line format and the non-whitespace requirement, and both are covered with a matching and a non-matching case.
- **Stdout:** The spec does not define stdout content, so tests do not assert it.
- **`ENTRY` on Windows:** `shlex.split` in POSIX mode consumes backslashes in paths, so `ENTRY` should use forward slashes (for example `python C:/path/synth_configs.py`).