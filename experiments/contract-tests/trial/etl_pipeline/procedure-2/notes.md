Unspecified:

- **MISSING_COLUMN:** The spec names the code but never says what triggers it. The test is skipped.
- **Error code per trigger:** Only the `TRANSPOSE` example (UNKNOWN_OP) and the `^^` example are tied to specific inputs. Asserting SCHEMA_VALIDATION_FAILED for a missing `dataset` and BAD_EXPR for expression syntax errors is inferred from the code names. Other schema violations (missing `op`, bad `steps` type) are only checked as errors with an allowed code.
- **Error `path` values:** Only the `pipeline.steps[0].op` example is checked exactly. Other paths are checked against the documented shape, or only for the `pipeline.steps[0]` prefix.
- **Required top-level structure:** Whether `pipeline` is required, whether `steps` is required, and whether `steps` must be an array are not stated.
- **`dataset` type:** The spec constrains only the element type, not whether `dataset` itself must be an array.
- **Expression grammar:** Operator precedence and associativity, unary minus, `^` on its own, literals, identifiers, and string values are not specified. Valid inputs are limited to simple expressions using the listed operators.
- **Expression evaluation:** No tests check how expressions evaluate, since the spec defines only normalization for them.
- **Conflicting rename fields:** Whether a `rename` with both `from`/`to` and `mapping` is an error, or which one wins, is not stated.
- **Empty collections:** Whether `columns: []` or `mapping: {}` is valid is not stated.
- **`n` edge values:** Whether `2.0` counts as an integer, and whether booleans or very large integers are accepted, is not stated.
- **Op-name validation vs. empty ops:** A whitespace-only `op` is only asserted to be an error, not which code it gets.
- **Multiple errors:** Which error is reported first when several exist, and whether later steps are still validated, is not stated.
- **Mapping and column emptiness:** Whether empty strings inside `columns` or as mapping keys/values are invalid is not stated. R19 covers only named fields.
- **Duplicate values:** Duplicate column names or mapping keys are not addressed.
- **Layered inputs (rule 6) and patterns (rule 7):** The spec has no layered or merged inputs and no pattern metacharacters, so those rules produce no tests.
- **Message wording and the lowercasing of `op` inside messages:** Not asserted, because the spec leaves them unprescribed.