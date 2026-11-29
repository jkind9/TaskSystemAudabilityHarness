I wrote these from the spec only and did not run them, since I can't see or execute the program. Where the spec contradicts itself, I avoided hard-coding one side:

- **Example 1 warnings:** the example shows a warning for `optimizer` (a same-type string overwrite), but the rules say same-type overwrites are silent. The test follows the rule.
- **Example 1 output:** the printed JSON omits `resources.profile`, but deep merge keeps it from `defaults.yaml`. The test expects `profile` to be present.
- **Empty `warnings.txt`:** the spec allows either zero bytes or a single newline, so the test accepts both.
- **Duplicate `--out`:** the spec says "last occurrence wins" but also lists duplicate `--out` as `INVALID_INPUT`. The test accepts either.
- **Defaults vs. base:** rule 1 makes `defaults.yaml` higher precedence than `base.yaml`, but rule 6 says defaults should "not override user-provided keys." The tests follow the layer order.