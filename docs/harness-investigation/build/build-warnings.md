# Size and nesting warnings · build-warnings

Keep both changes in the private build. Each oversized file and each function four levels deep gave one warning. Four early returns gave none. Production copies still block closure. The check covers Python and parseable JavaScript and TypeScript. Unsupported syntax can leave a check incomplete. Without Python the indentation estimate is approximate.

The size change `51edecf700cbb5e81bfd1452355a1983819ce64f` follows `9a9ad53ec2d5dfc84bf7bcc13c179e96066c35da`. With the new expectations the parent passed 3/10. The change passed 10/10 before and after commit. The gate passed with 12/13 behaviours on each side. Reading fell from 4,281 to 4,280 estimated tokens. The suite passed 448/450 with two history skips.

On nesting the parent passed 1/10 against the new tests. The first edit passed 8/10. It reported warnings out of order and described the fallback poorly. After correction 10/10 passed. Adding a typed example gave 11/11. Each of three committed runs passed 11/11. The scan still found the same 2/8 files. The first gate log says PASS but the process exit was unavailable on resume. A repeat checked the exit. Both builds still allow work after an unclear result.

[Request](../../../task_list/queue/build-warnings.md) · [Task 185](../../../task_list/done/185_step_3_warn_about_size_and_nesting.md) · [Owner direction](../../../task_list/queue/STEERS) · [Runtime, input hashes and history skips](build-setup.md)

Parent `51edecf700cbb5e81bfd1452355a1983819ce64f`

Change `4f34a14931f46ddfc81992a68f82b73935fefd42`

| | Parent | Change |
|---|---:|---:|
| Promised behaviours that held | 12 of 13 | 12 of 13 |
| Text to read, about tokens | 4280 | 4263 |
| ... working rules | 959 | 959 |
| ... queue guide | 1346 | 1346 |
| ... messages in the scenario | 1974 | 1957 |
| Words per sentence | 9.7 | 9.7 |
| Sentences over 25 words | 8 | 8 |
| Flagged phrases | 1 | 1 |
| Words in the records and page | 320 | 298 |
| Code lines, without tests | 28780 | 28759 |
| Functions nested over three levels | 43 | 43 |
| Deepest nesting | 7 | 7 |
| Copied lines | 919 | 919 |
| Files over 800 lines | 2 | 2 |

Suite on the change above · 452 tests, 450 passed, 0 failed, 2 skipped. No benchmark tokens used.

<details>
<summary>Commands and private evidence</summary>

```powershell
$b='private/redesign-build'
node tools/redesign/gate/gate.cjs (git -C $b rev-parse HEAD^) (git -C $b rev-parse HEAD) --repo private/redesign-build
node tools/redesign/run-harness-tests.cjs private/redesign-build
node --test --test-name-pattern="over 800|size gate|oversized|committed size|shrinks escape|splitter hint|copying it|duplicate block" private/redesign-build/harness/task-system/tests/test_lean_flow.js private/redesign-build/harness/task-system/tests/test_size_gate_scope.js
node --test --test-name-pattern="nesting|nested function|records the check|python complexity|UTF-8 source|temporary folder|python unreachable" private/redesign-build/harness/task-system/tests/test_lean_flow.js private/redesign-build/harness/task-system/tests/test_lean_checks.js private/redesign-build/harness/task-system/tests/test_lean_nospawn.js private/redesign-build/harness/task-system/tests/test_finish_inputs.js
node --expose-internals tools/redesign/3-code/measure.cjs private/redesign-build
```

Private logs under `private/redesign-logs/build-warnings/`. Wall time includes any interruption.

File | Exit | Seconds | SHA-256
---|---:|---:|---
before.log | 1 | 5 | `d66d71b42672ce60c3a92ccb7321cf2070dfca806b76877b2af48a8c53261265`
depth-check.log | 1 | 4 | `70aac82e941bd114c4788c74288e47c2e95cd98f560060bab99aa69adf5950a8`
depth-check2.log | 0 | 4 | `97353a678ca09f96548671ff6619edf82cade7770fa2b3b4cab479d966d71fde`
depth-check3.log | 0 | 6 | `04ab749c3bd17c156be2bc176e6d5d625d136c9ab145dc52ea7fea4369650935`
direct.log | 0 | 9 | `e6c00edb3c1ed7f08e4547607a0f3adcb17b4deb0aae7bd32fc0c3f9750d4df4`
gate.log | unknown | 65 | `164f609cc1a5a3c1f6ee0488cb0978e1745b9ffebeaa5a94987ef6a9f72a273a`
order2.log | 0 | 10 | `381f9c105e934d1f027adf531ecca5f79b55927133285a50b268f8ac4a5352ce`
order3.log | 0 | 9 | `a036fe13b9a747566354b2b5c38c8bcb2963ce271d9d248e29e5b434c5362e4e`
scan.log | 0 | 0 | `e9fd738d278143b34faa19ba2ef51bbe6aaa4d6330efab7ed26d13eceff0503d`
size-before.log | 1 | 10 | `32ab2e71ff91d6d4f722bd08fa4a1dff7964e7ac3a9f7e83fa85813b684750c6`
size-check.log | 0 | 19 | `ba55dc893671e419d6700685925342798da1a3cb0c50c04ab3f29dd8b930b3a5`
size-direct.log | 0 | 29 | `5f8b215c6737552e41162ab270f04b52ca15b1436a02048204eb13f351cea342`
size-gate.log | 0 | 77 | `9f3c6183d873cb46ffcfa3ea434239530ad104bde571c50d765a8695b28067cd`
size-suite.log | 0 | 401 | `2e59263d234f5c9beadf775d1f013e3b03ff35fe5011b7acd8d0027bf585ebea`
suite.log | 0 | 330 | `3de8ab1e560319533b354d6cd4817f25a8f21ed63ee46bd7cc4af565b990a53e`
verify-gate.log | 0 | 50 | `164f609cc1a5a3c1f6ee0488cb0978e1745b9ffebeaa5a94987ef6a9f72a273a`

</details>
