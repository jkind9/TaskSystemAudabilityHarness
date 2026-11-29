Unspecified:

- Whether `pipeline` is required, and whether `steps` may be omitted.
- The `path` format for errors other than the two examples. The spec's notation `pipeline.steps[<i>][.<field>...]` is read as an optional `.field` suffix. Tests check only the `pipeline.steps[i]` prefix, except the UNKNOWN_OP example, which asserts the exact path from the spec.
- Which code applies to a missing required field such as `op`, `columns`, `where`, or a non-object dataset element. The spec does not say whether these return SCHEMA_VALIDATION_FAILED or MISSING_COLUMN, so the tests for those cases check only status and exit code.
- Whether MISSING_COLUMN means a missing `columns` key (the inferred trigger used here) or a column that does not exist in the dataset. The spec does not say whether columns are checked against the dataset.
- The trigger for SCHEMA_VALIDATION_FAILED. It is inferred from a missing `dataset`, and the test name ends in `_inferred`.
- The error `path` for a top-level error such as a missing `dataset`. It is not asserted.
- Whether whitespace-only column names, mapping keys, or mapping values are invalid. Rule 9 names "fields", and it is unclear whether it covers list elements or mapping entries. Not tested.
- Precedence when a rename has both `from`/`to` and `mapping`. Not tested.
- Which numeric types count as integers for `limit`. Only `-1` (rejected), `0` (accepted), and `2.5` (rejected) are tested. Behaviour for `3.0` and booleans is not pinned down.
- Expression grammar details: operator precedence and associativity, unary minus, string literals, and whether identifiers must match dataset columns. Only the listed operators are tested, not their precedence.
- Whether an expression that refers to an unknown name is BAD_EXPR, MISSING_COLUMN, or accepted.
- Behaviour on malformed JSON on STDIN. Not specified, not tested.
- Whether extra keys in `normalized` other than `steps` are allowed. Tests check `normalized.steps` only.
- Key order of the `rename` output. Only the `op` first and alphabetical ordering rule is tested, on a `map` step.
- Whether dataset rows are checked beyond being JSON objects.
- Rules 6 (layered merge) and 7 (pattern metacharacters) do not apply. The spec has no layered inputs and no regex patterns, so no tests were written for them.