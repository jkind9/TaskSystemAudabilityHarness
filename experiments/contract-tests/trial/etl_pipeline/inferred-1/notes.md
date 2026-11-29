Unspecified:

- **Code for a missing required step field.** The spec does not say whether a missing `where`, `as`, `expr`, `from`/`to`, or `n` yields `MISSING_COLUMN`, `SCHEMA_VALIDATION_FAILED`, or `BAD_EXPR`. Tests only check `status`/exit code for those, except the `select` case.
- **Meaning of `MISSING_COLUMN`.** It could mean a `select`/`rename` referencing a column absent from `dataset`, or a missing `columns` field. I used the missing `columns` field as the trigger (`_inferred`), which may be wrong. The spec never says dataset contents are checked.
- **Code for `dataset` being missing.** `SCHEMA_VALIDATION_FAILED` for a missing `dataset` is inferred (`_inferred`).
- **Codes for other schema failures.** The codes for non-object steps, missing `op`, wrong types, blank fields, and non-object dataset elements are not specified. Those tests check only the error status and exit code 1.
- **`path` for non-column errors.** The exact path format is only shown for the `columns` and `op` examples. Paths for other errors are not asserted.
- **Expression grammar.** Operator precedence and associativity, which tokens are allowed (identifiers, numbers, strings, `^`, `**`, `%`, unary minus), and whether identifiers are column references are all unstated. Only the listed operator forms are asserted as valid.
- **Syntax errors beyond `^^`.** I assumed `a +`, `a + * b`, and `(a + b` are "obvious syntax errors". The spec does not say so explicitly, and the code for them is not asserted.
- **Numeric edge cases.** Whether `n` accepts `true`, `2.0`, or very large integers is not stated.
- **Rename details.** Whether a `rename` with both `from`/`to` and `mapping` is an error, whether `from`/`to` are dropped from output (the example suggests so; the test checks it), and whether an empty `mapping` is valid are not stated.
- **Empty and duplicate columns.** Whether `columns: []` is valid, and whether duplicate column names are allowed, are not stated.
- **Unknown keys inside `pipeline`.** The spec says only top-level unknown keys are ignored; behaviour for unknown keys inside `pipeline` is unspecified.
- **Error precedence.** When a pipeline has several errors, which one is reported (first step, first field, or validation order) is not stated.
- **Invalid JSON on STDIN.** The output and exit code for malformed input are not specified.
- **Output key order.** Only step key order is specified; the top-level key order is not asserted.
- **Rule 6 and rule 7 cases.** No layered inputs, equal-valued path inputs, or pattern metacharacters appear in this spec, so they are not tested.