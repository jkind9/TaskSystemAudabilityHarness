Unspecified:

- What the merged document becomes when a layer is empty (`run.yaml` is null) and it replaces an object. R16 asserts only that the result is not `PARSE_ERROR`.
- Whether defaults injection may fill missing keys inside a section that is present. The spec says defaults "should not override user-provided keys", but `defaults.yaml` sits above `base.yaml` in precedence. Not tested.
- Duplicate `--out`: the error table names it as `INVALID_INPUT` (R4), but R2 says the last duplicate wins. I followed the table for `--out` and last-wins for `--base`.
- The empty `warnings.txt` form: the spec allows both zero bytes and a single newline. R25 accepts either.
- Example 1's `warnings.txt` line uses a different format (`replaced`) and records a same-type change. I followed R23 and R24 instead. Example 1's expected output also omits `resources.profile`, which R18 keeps from `defaults.yaml`.
- Missing `--env`: the spec does not name the error code. R10 assumes `MISSING_FILE` (marked `_inferred`).
- Check order when several errors apply at once (for example, a non-object root plus a missing `experiment_name`). Not tested.
- Whether a CONFLICT warning is recorded when a null layer replaces a value, or when the root type changes. R35 does not check warnings.
- Whether a JSON boolean counts as a positive integer for `world_size`/`count`, and whether `8.0` counts as an integer. Not tested.
- JSON Pointer escaping (`~0`, `~1`) for keys that contain `/` or `~`. Not tested.
- Whether an empty string `""` for `experiment_name` gives `INVALID_VALUE` or `MISSING_KEY`. Only the whitespace-only case is tested.
- Content of stdout and of stderr on success beyond the spec's example that stderr is empty.
- Conflict warnings for array-to-array overwrites and for conflicts under keys that exist only in a higher layer. Only the scalar/array and string/object cases are tested.
- Non-UTF-8 input, a BOM, YAML merge keys (`<<:`), and YAML tags such as dates. Not specified; not tested.
- Whether `env.list` values are merged anywhere. The spec says they may be ignored, so only acceptance is checked.