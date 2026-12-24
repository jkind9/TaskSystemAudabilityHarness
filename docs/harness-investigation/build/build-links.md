# Repair commit citations · build-links

Retain the repair for local testing. Keep the first-PC replay on hold. The parent returned the replacement commit after both replacement and deletion. On the repaired build the citation opened the original in all three checks. The parent comparison passed.

[Patch](../redesign/patches/5-receipt.patch) SHA-256 `ed2142019804b7d348aef68ad564c2bb7066e1f97f8548531dc13676717d968b`. Applied its test first, then its production change. Evidence tests rose from 4 of 5 to 5 of 5. The fixture checked the Git object at the recorded path. Original, restored, absent and wrong-path cases behaved as expected.

The fixture exited 2 after the local checks because this PC lacks the private campaign. No historical records were verified here. The required split remains 74 preserved, five repaired and six uncited out of 85.

[Request](../../../task_list/queue/build-links.md) · [Task 182](../../../task_list/done/182_step_1_repair_commit_links.md) · [Owner direction](../../../task_list/queue/STEERS) · [Runtime, input hashes and skipped version tests](build-setup.md)

Parent `1020adf1e549ebaa52e8b4566b5b276af50dc82b`

Change `10ec75b51dfd399a4aee8a301fa4aafc2e216c5a`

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
| Code lines, without tests | 28820 | 28830 |
| Functions nested over three levels | 43 | 43 |
| Deepest nesting | 7 | 7 |
| Copied lines | 919 | 919 |
| Files over 800 lines | 2 | 2 |

Suite · 450 tests, 448 passed, 0 failed, 2 skipped. No benchmark tokens used.

## Checks

```
node --test private/redesign-build/harness/task-system/tests/test_evidence.js
node tools/redesign/5-records/check.cjs private/redesign-build private/redesign-start
node --test --test-name-pattern="citation still opens" private/redesign-build/harness/task-system/tests/test_evidence.js
node tools/redesign/gate/gate.cjs <parent> <change> --repo private/redesign-build
node tools/redesign/run-harness-tests.cjs private/redesign-build
```

Private logs under `private/redesign-logs/build-links/` with elapsed seconds and SHA-256

- before.log · exit 1 · 28 s · `6f73f6204270d4d338a6100d214ed5b6fd072561052f3f5bad7fd23a382b4c75`
- direct.log · exit 0 · 33 s · `ed0bfa9eba6fb630755c774454e58d81428b936db3300f35fd8795b7befd4202`
- fixture.log · exit 2 · 11 s · `145a205365d9439a88c4fd31ff15e0f4345d0d2ae5a91361be44f178d3c8c35c`
- gate.log · exit 0 · 76 s · `a0ccd4801c837014667e0dc05211fbdc2dde92736db4ddab3c4d4aa84720cdf8`
- order2.log · exit 0 · 2 s · `00f91b34f76bc1c25663dfa3d38073b3d489b0574d64e18435099d7a13407724`
- order3.log · exit 0 · 2 s · `ff92fb5863a3eecfad30e4c4fbc00ab77ed40d4c9fa3da1f5be409d7b7bc1b1d`
- suite.log · exit 0 · 253 s · `2e59263d234f5c9beadf775d1f013e3b03ff35fe5011b7acd8d0027bf585ebea`
