Unspecified:

- Duplicate `--out`: the table lists it as `INVALID_INPUT`, but the invocation rule says the last duplicate wins. I tested last-wins only for `--base` and did not assert either behaviour for `--out`.
- Empty or null top-level layers: `run.yaml` or `defaults.yaml` that parse to null (or a non-object) are not specified as to how they merge. R13 only checks that the result is not `PARSE_ERROR`.
- Defaults vs. base precedence: `defaults.yaml` sits above `base.yaml`, so "defaults should not override user-provided keys" is only testable against `flags.json` (R22).
- Empty `warnings.txt`: the spec gives both "zero bytes" and "a trailing newline and no text". R25 accepts any whitespace-only content.
- Warning pointer escaping: `~0`/`~1` escaping for keys containing `/` or `~`, and pointers into array elements, are not stated and are not tested.
- Warning order: the order of multiple CONFLICT lines is not stated. R25 compares them as a set.
- Error code choice where the spec gives no explicit code: resources missing both `accelerators` and `profile` (I assumed `MISSING_KEY`), `training` absent (`MISSING_KEY`), empty or non-string `experiment_name` (`INVALID_VALUE`), and check ordering when the document is non-object and keys are also missing (I assumed `INVALID_STRUCTURE` wins).
- Non-object `flags.json` (e.g. a top-level array): the table says it is a JSON object, but the error for a non-object is not stated.
- Numeric edge cases: whether `2.0` or a boolean counts as a positive integer for `world_size` or `count` is not tested.
- Null leaf values: whether a null overwriting a map or scalar counts as a type change (and so warns) is not stated.
- `env.list`: whether a missing, empty, or malformed `env.list` (for example a line without `=`) is an error is not stated. R9 only tests a valid file.
- Message text: whether the envelope message names the file or field is only a "should" in the spec. I asserted only that `message` is a non-empty string.
- "Visible characters" beyond whitespace (e.g. zero-width or control characters) is not defined.
- Non-UTF-8 input bytes: the behaviour is not stated and is not tested.
- The `--out` existence check: the harness creates `out/`, so the behaviour when it is absent is not tested.
- Unknown top-level keys in the merged document are not explicitly covered; R11 checks only nested keys.