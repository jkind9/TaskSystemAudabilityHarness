# Isolated baseline · build-setup

Fix the two faulty messages next. The suite passed. The expected STOP identifies what the redesign must fix. This comparison uses simulated receipts. It provides no model scores or evidence of faster reading.

[Owner release](../../../task_list/queue/STEERS) · [Request](../../../task_list/queue/build-setup.md) · [Task 180](../../../task_list/done/180_make_the_working_copy.md) · [Protocol](../../../tools/redesign/gate/README.md)

## Inputs

- Dev `c423e6bfdc340fa17f584050b0f4f4b2425f33fe`. Start `1c82b255eb7b81f3372b2e7b86f83f38572c6652` matches local `origin/builds/next`. Both resolved in the private clone.
- Windows, Git 2.53.0.windows.1, Python 3.12.10. Used the signed standalone Node 22.21.0 binary in `private/redesign-logs/runtime` without changing system Node. SHA-256 `47cd67453da180a39cdf5daedb89862667b8e627e60c116607874633450cd30d`.
- From candidate, `git clone --no-checkout --no-hardlinks --quiet . private/redesign-build`, then in that copy `git switch -c redesign 1c82b25` and `git worktree add --detach ../redesign-start 1c82b25`. All exited 0. Both trees started clean.

## Results

`node tools/redesign/gate/gate.cjs c423e6b 1c82b25 --repo private/redesign-build --final` exited 1 after 64 s. The start let work proceed after an unclear result. A refusal printed a stack trace. Another message had a broken apostrophe. Text stayed above the 60% limit at 76%. Nesting and flagged phrases rose.

| | Dev | Start |
|---|---:|---:|
| Promised behaviours that held | 12 of 13 | 10 of 13 |
| Text to read, about tokens | 5952 | 4530 |
| ... working rules | 1391 | 960 |
| ... queue guide | 2380 | 1346 |
| ... messages in the scenario | 2180 | 2223 |
| Words per sentence | 10.6 | 9.8 |
| Sentences over 25 words | 13 | 8 |
| Flagged phrases | 0 | 1 |
| Words in the records and page | 298 | 320 |
| Code lines, without tests | 28366 | 28820 |
| Functions nested over three levels | 42 | 43 |
| Deepest nesting | 7 | 7 |
| Copied lines | 919 | 919 |
| Files over 800 lines | 2 | 2 |

`node tools/redesign/run-harness-tests.cjs private/redesign-build` exited 0 after 233 s. Of 449 tests, 447 passed and none failed. The two version tests need the standalone harness history with v1 and v2 tags. This study checkout lacks that history. Retain the unchanged start. No benchmark tokens used.

Private logs under `private/redesign-logs/build-setup/` with SHA-256

- `gate.log` · `ad9d0a780c469fa05eb29ee7607392ffc2ea4ddfc57b0a9ff037377ad037faa7`
- `suite.log` · `c65342c53dcb9c1a9a8085703601c80b63ddaaeb521ebba44808ac342419cd1b`

## Check inputs

SHA-256 for files under `tools/redesign/`. The gate and suite used these working files because the controller has uncommitted changes.

```
7c66c191a8d3c8811dded9e0773578daa6c253256240d18225cf9050432dd6d0 gate/depth.cjs
ec92fb028ca62a5bcc8016f8a38ac2f88f738cdee04a89dba8167260491a4f2d gate/depth.py
1f84fa1b9ed6d990fa4f039c0baf28c5b5bb25008a572a6817120a7fa0e983fc gate/gate.cjs
d28fa501c05bbfc38500f297f00f297110a9e79181a8bb77272161381a1f9ffe gate/measure.cjs
c1192d7a8a75ffcfb8fa761cae0154d1dc9eaa4040e59775c4cc09a2f849aa8c gate/rules.json
25366ca3fbb3e37a506799606a2193c1ad26b519b4b8158e26f902a87b8c93a7 gate/scenario.cjs
aa214d45695e0c55c8626415655a722017088c6a88571d5e797ed3a02fab378e run-harness-tests.cjs
```
