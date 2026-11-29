Unspecified:

- **MISSING_COLUMN:** the spec lists the code but never says when it is raised, so there is no test for it.
- **Error code for each failure:** the spec does not map conditions to codes. I assert SCHEMA_VALIDATION_FAILED for a missing dataset and BAD_EXPR for expression syntax errors, based on the code names. For missing or mistyped fields and blank-after-trim values, I check only status and exit code.
- **Path for each error:** I check only the path format, except for the spec's `pipeline.steps[2].columns` example, which I take as the path for a non-array `columns`. The path for a missing dataset (a top-level error) is not given.
- **Identifiers in expressions:** the spec does not say whether expression names must exist as dataset columns. I used datasets that define every name I use, so the tests do not depend on this.
- **Near-miss syntax:** the spec gives only `^^` as an example of an obvious syntax error. I treated the other near-misses (e.g. `a * / b`, `not * a`, unbalanced parentheses) as obvious under the same rule. I avoided `+ +` and `- -` because unary signs may be valid.
- **Empty and duplicate values:** the spec does not say whether an empty `columns` array, an empty `mapping` object, duplicate column names, or a rename with both `from`/`to` and `mapping` is valid.
- **Whitespace-only column names and mapping keys:** rule 9 says "fields" are invalid when blank after trimming. It is unclear whether column names and mapping keys count as fields, so I did not test them.
- **Whitespace-only op:** the spec does not say whether it yields UNKNOWN_OP or another code.
- **Operator precedence and associativity:** not checked, since output contains only the normalized expression string.
- **Numeric forms of `n`:** whether `2.0` counts as an integer is not stated. I tested `1.5` only.
- **Other malformed input:** non-list `steps`, non-object `pipeline`, and malformed JSON on STDIN are not covered by the spec.
- **Output stream for errors:** I assume error JSON goes to STDOUT. The spec does not say.
- **Multiple errors:** the spec does not say which error is reported first when several exist. Each test uses an input with a single error.
- **Layered inputs:** the spec has no layered or merged inputs, so rule 6 does not apply.