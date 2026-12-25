# Report opening held · build-reports

Hold owner timing and keep the original opening. Two attempts passed the parent comparison but failed the full suite. The second failure remains unexplained. The scan can proceed independently.

## Matched example from the reverted retry

Both versions cited `b6d94907feb2d52a8a3aef67bfe1a0c80b4cac0b:count.json`. Both resolved to blob `ae67ee7a526cf424e1edb07a7987ef6475667c37`. Both flagged changed or missing evidence and made no complaint about the original.

- Parent · Count IDs (measured, self-checked): Wait for a second day. One day cannot establish a trend. Saved: count 7. Limit: One day only. [b6d9490]
- Change · Wait for a second day. One day cannot establish a trend. Limit: One day only. Two entries remain unverified. Saved: count 7. Count IDs (measured, self-checked) [b6d9490]

## Attempts

The parent `10ec75b51dfd399a4aee8a301fa4aafc2e216c5a` failed 4 of 10 new expectations. The first change `9b0d5ada7e9febffa644c5781d4a10439728c41a` passed those checks but failed 1 of 450 suite tests. Its guidance lost the required phrase “including any failed check”.

The revert restored the parent tree. Its gate printed PASS. The session interruption lost the gate exit code. Repeating that comparison returned 0. The disposable install test returned a null status during a three-hour gap. The cause is uncertain. On the unchanged tree all six removal tests passed and the suite passed 448 of 450 with two history skips.

The retry restored the required phrase. All 12 direct checks passed. Order held across three runs. All four historical pairs preserved their sentences. Both clients rendered identical instructions in scratch homes. The change retained a second limit the parent omitted. Its scenario cost rose by 11 estimated tokens. Reading speed remains unknown.

The retry `c9b50f18d93e32285df6082eab664f3b85d48f85` followed the first revert `4e66db36a57ee7ed7673e4089558629c642a0309`. One of 450 suite tests failed. The runner reported only an exit of 1 for the hyperparameter hook. It passed separately on both versions. The second revert restored the exact tree of the last retained build. The table compares the retry with that revert.

Private example script `pair.txt` SHA-256 `c5c4daf3e17ee4f373fe968d380eab4f2e855ef1ec2d7539433ed7cb21cc4102`. The historical reading page stayed at `61d36b50eb2d13b14e26251d3a20acbf4ed74e358c7dde372bc38cb5eadd3474`. The wording check was `5e5e13e5b9d87e5d83078143f670e001b218b56a69ad3564780e86b80624b6bd`.

[Request](../../../task_list/queue/build-reports.md) · [Task 183](../../../task_list/done/183_step_2_put_the_next_action_first_in_reports.md) · [Owner direction](../../../task_list/queue/STEERS) · [Runtime, input hashes and history skips](build-setup.md)

Parent `c9b50f18d93e32285df6082eab664f3b85d48f85`

Change `8561a59a4a58222c9cf51454291aa9fe45dac15b`

| | Parent | Change |
|---|---:|---:|
| Promised behaviours that held | 12 of 13 | 12 of 13 |
| Text to read, about tokens | 4292 | 4281 |
| ... working rules | 971 | 960 |
| ... queue guide | 1346 | 1346 |
| ... messages in the scenario | 1974 | 1974 |
| Words per sentence | 9.7 | 9.7 |
| Sentences over 25 words | 8 | 8 |
| Flagged phrases | 1 | 1 |
| Words in the records and page | 320 | 320 |
| Code lines, without tests | 28832 | 28830 |
| Functions nested over three levels | 43 | 43 |
| Deepest nesting | 7 | 7 |
| Copied lines | 919 | 919 |
| Files over 800 lines | 2 | 2 |

Suite on the change above · 450 tests, 448 passed, 0 failed, 2 skipped. No benchmark tokens used.

<details>
<summary>Commands and private evidence</summary>

```powershell
$b='private/redesign-build'
node tools/redesign/gate/gate.cjs (git -C $b rev-parse HEAD^) (git -C $b rev-parse HEAD) --repo private/redesign-build
node tools/redesign/run-harness-tests.cjs private/redesign-build
node --test private/redesign-build/harness/task-system/tests/test_closing_report.js private/redesign-build/harness/task-system/tests/test_plain_english.js private/redesign-build/harness/task-system/tests/test_delivery.js
node --test private/redesign-build/harness/task-system/tests/test_closing_report.js private/redesign-build/harness/task-system/tests/test_plain_english.js private/redesign-build/harness/task-system/tests/test_delivery.js private/redesign-build/harness/task-system/tests/test_rules_kept.js
node --test --test-name-pattern="end of a queue|one explanation" private/redesign-build/harness/task-system/tests/test_closing_report.js private/redesign-build/harness/task-system/tests/test_plain_english.js
node tools/redesign/2-language/check.cjs --reports private/redesign-start
node --test private/redesign-build/harness/task-system/tests/test_rules_kept.js
node --test private/redesign-build/harness/task-system/tests/test_uninstall.js
$dir='private/redesign-logs/build-reports'
Get-Content -Raw $dir/pair.txt | node -
# Retry used a fresh sample-retry folder.
node $dir/render/harness/tools/render.cjs
node $dir/render-retry/harness/tools/render.cjs
node tools/redesign/gate/gate.cjs 9b0d5ad 4e66db3 --repo private/redesign-build
node private/redesign-logs/build-reports/parent/harness/scripts/hooks/tests/test_hyperparam_gate.js
node private/redesign-build/harness/scripts/hooks/tests/test_hyperparam_gate.js
node --test private/redesign-build/harness/scripts/hooks/tests/test_hyperparam_gate.js private/redesign-build/harness/task-system/tests/test_rules_kept.js private/redesign-build/harness/task-system/tests/test_closing_report.js
```

Private logs under `private/redesign-logs/build-reports/`. Wall time includes any interruption.

File | Exit | Seconds | SHA-256
---|---:|---:|---
before.log | 1 | 12 | `50759c10c9c105486440ed4323cde52495c52cf255598caf585f5e780f69aa2d`
direct.log | 0 | 20 | `3d7f70cfe0a5901a338a64d1035192b97d2398bfa25c334d56133fbf4f729f44`
final-revert-direct.log | 0 | 7 | `3c6ebc264c6291baa05f132f4b658a6d2c749bd1c7ed1abd971af1394e9319a3`
final-revert-gate.log | 0 | 31 | `b2c86a3a21c35d993b6aa720eb6cea0d9b63778fc982e489eeb8f6643cf5cfe7`
final-revert-suite.log | 0 | 167 | `2e59263d234f5c9beadf775d1f013e3b03ff35fe5011b7acd8d0027bf585ebea`
gate.log | 0 | 40 | `1e3912847bda67f3ac7f49979e0d1baf4740560823e48b3d320e1c7e4f2d95fc`
order2.log | 0 | 7 | `bdb2e7ecbc99c2f66b29ed4c2e425969609213d9503c81152ab36882b75e3314`
order3.log | 0 | 6 | `a0b5c16c0324c54abec3eed1b3a7c23aca709ac07661ba09296fe77726883f74`
pair.log | 0 | 2 | `6b716c1e58a9c6e4563e780a219e37d296746162fb202ea1b81ea6dc6955da63`
parent-hook.log | 0 | 1 | `0a54c6488f04ad4486946ba2f9be5a7b70a97f5090ab3275ce051ceaa3a421de`
render.log | 0 | 3 | `c16ae9bfee8c07346368d9e6985ffaeb56f787b605ad79701f754e599ebd4f59`
retained-gate.log | 0 | 62 | `cf971bc43ccd257ce38fa467aea4ad08ca6db5ee58cf5d4de274a72349f77919`
retained-suite.log | 0 | 160 | `2e59263d234f5c9beadf775d1f013e3b03ff35fe5011b7acd8d0027bf585ebea`
retained-uninstall.log | 6 passed, exit lost | 6 | `7b0e2175a35bd95d0d6b8bd6f6ab3e91b69f13c7712e53e00e13b1d5ef48b661`
retry-direct.log | 0 | 20 | `1f1f145e3ef390871ab5f45a5bd9dddb5135cd9f2def9ffabc7008feda81747a`
retry-gate.log | 0 | 36 | `aea0c343fa9b5493273435f1126f9f610c9c7ef2830a6c446d8419b04d627042`
retry-hook.log | 0 | 1 | `0a54c6488f04ad4486946ba2f9be5a7b70a97f5090ab3275ce051ceaa3a421de`
retry-order2.log | 0 | 6 | `8b3a0ee669e106d717491b56d4509015662a259b89c616fbcfabd6d9f8983522`
retry-order3.log | 0 | 5 | `3366265363dc2b693fc2151e7ad0bb92b9110da2c96508bd35b03eb39ce549b0`
retry-pair.log | 0 | 2 | `ee1b7639a248e1d275804e6f3fc2ad464245039fde949112503192dd7846e99c`
retry-render.log | 0 | 1 | `b33af1fadf4e6f64716d5a754f896ce385b9e75ad3b3bde4a4bff54c0ec67bf3`
retry-suite.log | 1 | 240 | `c8bba6b11dd648da555d2a1228aef092a49eb56974437e8981f4e83c2f298f87`
retry-wording.log | 0 | 0 | `903d0cee7d39c4b983f3d7a23e8ba16cfc5f0ec3b066b5a9e2e7b86a0da8007f`
revert-direct.log | 0 | 0 | `5ab762fa757f01e57a27790e5cfe3593ff0796e32348e9cc43ea339f92cd47a6`
revert-gate.log | unknown | 48 | `5af036bc6355f84abe79f85232c3a5f74615855c95c4cfbb7856f43ec6be30bc`
revert-suite.log | 1 | 11042 | `60a2d8079004c45dfad571d95ccf5254f454956155ac55bee13db139a4ee9a23`
suite.log | 1 | 222 | `7577ef5f3d12b9704645dd5a21d3d9eef6c477414a9c933a6e01aa45452deb8b`
wording.log | 0 | 0 | `903d0cee7d39c4b983f3d7a23e8ba16cfc5f0ec3b066b5a9e2e7b86a0da8007f`

</details>
