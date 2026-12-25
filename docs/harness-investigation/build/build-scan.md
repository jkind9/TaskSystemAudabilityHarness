# Directory scan · build-scan

Keep the simpler scan. It found the same two oversized files in all three runs. The other six stayed out, including the 800-line boundary, generated directories and non-code. The parent's four levels failed the two-level check before the patch. The change passed at two levels. The comparison against its parent also passed.

The measured paths were `b.py` at 802 lines and `src/a.js` at 801. The fixture covers eight files. It provides no runtime estimate. The script compares against the start, whose scan blob matches the parent at `5879046f43a4bcd9e316ac3da8f06d9c8d5eff3b`.

[Patch](../redesign/patches/3-scan.patch) SHA-256 `d6f099cd57547accb9d07c5c7adcceaab99f2c7d7583ca93f8bb006c6308c4aa`. Measurement script SHA-256 `d82bba803e4501f3b4475c9d0555a9359ca8381d9455dc88d49994c9cd9e0b10`.

[Request](../../../task_list/queue/build-scan.md) · [Task 184](../../../task_list/done/184_step_3_simplify_the_file_scan.md) · [Owner direction](../../../task_list/queue/STEERS) · [Runtime, input hashes and history skips](build-setup.md)

Parent `8561a59a4a58222c9cf51454291aa9fe45dac15b`

Change `9a9ad53ec2d5dfc84bf7bcc13c179e96066c35da`

| | Parent | Change |
|---|---:|---:|
| Promised behaviours that held | 12 of 13 | 12 of 13 |
| Text to read, about tokens | 4281 | 4281 |
| ... working rules | 960 | 960 |
| ... queue guide | 1346 | 1346 |
| ... messages in the scenario | 1974 | 1974 |
| Words per sentence | 9.7 | 9.7 |
| Sentences over 25 words | 8 | 8 |
| Flagged phrases | 1 | 1 |
| Words in the records and page | 320 | 320 |
| Code lines, without tests | 28830 | 28831 |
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
node --expose-internals tools/redesign/3-code/measure.cjs private/redesign-build
```

Private logs under `private/redesign-logs/build-scan/`. Wall time includes any interruption.

File | Exit | Seconds | SHA-256
---|---:|---:|---
before.log | 1 | 0 | `631a54ee3d34d82831f216b78bc0648a0cf631653e3b30bc793ef5c4f5a2ae1e`
direct1.log | 0 | 0 | `e9fd738d278143b34faa19ba2ef51bbe6aaa4d6330efab7ed26d13eceff0503d`
direct2.log | 0 | 0 | `e9fd738d278143b34faa19ba2ef51bbe6aaa4d6330efab7ed26d13eceff0503d`
direct3.log | 0 | 0 | `e9fd738d278143b34faa19ba2ef51bbe6aaa4d6330efab7ed26d13eceff0503d`
gate.log | 0 | 29 | `9b1c3addfd817215d1dc50034a2e23b0a2772909bd07e501f07a40a1b350713a`
suite.log | 0 | 160 | `2e59263d234f5c9beadf775d1f013e3b03ff35fe5011b7acd8d0027bf585ebea`

</details>
