# Worker instructions in queue help · build-cut-guide

Keep the retry in the private build. Reading fell by 831 estimated tokens against a minimum saving of 500. Help got longer while the separate guide left the build. The full suite passed apart from two history skips. One required behaviour still fails.

The original parent `4f34a14931f46ddfc81992a68f82b73935fefd42` passed 1/4 new expectations. Trial `5f9b068dae8eeb356b73da6ead79c9a5d102c14a` passed 4/4. Reading fell from 4,263 to 3,432 estimated tokens. The suite passed 449/452 with one failure and two history skips. The list of commands used in the instructions omitted the newly documented queue command.

The first upgrade check stopped on dev. It had moved a personal approval rule into backup. Both the parent and trial kept it inactive. Removal restored 7/7 original files. Both also lost access to a rule made while dev was active when upgrading to a different folder. Tests used scratch homes for both clients. No real approvals were used. The owner delegated the choice in `9f1380c08405f231e7ac35859100d58d9a65343d`. Keep current approvals active and flag older ones for review until removal. The failed tests stand.

Revert `ff35fd96ae4fd879c4bf36cd5253337f74e09532` restored the parent tree `64158a271a86638fc72d422444f954dd1793316b`. Comparing the revert with the trial stopped on two restored long sentences. Comparing with the retained parent passed with identical metrics. The direct checks passed 5/5. The suite passed 450/452. All suites skipped the same two history tests.

Approval fix `79518efb57f2c4ea6f2e0c0b08c0a94b0c466f27` followed the revert. The two new cases went from 0/2 to 2/2. The comparison passed at 12/13 with unchanged reading cost. It added 25 production lines. The suite passed 452/454. The earlier active-rule case passed. In three upgrades both clients kept their settings and expected hooks. Removal restored 7/7 files each time. The fix handles a dev link with its matching task folder. Other users' links stay in place. The version test now checks that fresh homes do not inherit approvals. It still needs a tagged checkout.

The guide retry added queue to the list of commands the instructions name. The parent passed 4/5 with that new expectation. The retry passed 5/5. No test was dropped. Each rule now has to appear in public help or the core instructions. The retired skill's prompt to keep running is gone. The owner and runner still control stops. Each of three disposable upgrades passed for both clients with all 7 files restored. The shorter text is a proxy. It does not establish comprehension or benchmark savings.

[Request](../../../task_list/queue/build-cut-guide.md) · [Task 186](../../../task_list/done/186_step_4_fold_the_queue_guide_into_help.md) · [Owner direction](../../../task_list/queue/STEERS) · [Runtime, input hashes and history skips](build-setup.md)

Parent `79518efb57f2c4ea6f2e0c0b08c0a94b0c466f27`

Change `64b196dbad8164fb6c0de211b2ddc08e04ec9062`

| | Parent | Change |
|---|---:|---:|
| Promised behaviours that held | 12 of 13 | 12 of 13 |
| Text to read, about tokens | 4263 | 3432 |
| ... working rules | 959 | 950 |
| ... queue guide | 1346 | 0 |
| ... messages in the scenario | 1957 | 2481 |
| Words per sentence | 9.7 | 8.9 |
| Sentences over 25 words | 8 | 6 |
| Flagged phrases | 1 | 1 |
| Words in the records and page | 298 | 298 |
| Code lines, without tests | 28784 | 28809 |
| Functions nested over three levels | 43 | 43 |
| Deepest nesting | 7 | 7 |
| Copied lines | 919 | 919 |
| Files over 800 lines | 2 | 2 |

Suite on the change above · 454 tests, 452 passed, 0 failed, 2 skipped. No benchmark tokens used.

<details>
<summary>Commands and private evidence</summary>

```powershell
$b='private/redesign-build'
node tools/redesign/gate/gate.cjs (git -C $b rev-parse HEAD^) (git -C $b rev-parse HEAD) --repo private/redesign-build
node tools/redesign/run-harness-tests.cjs private/redesign-build
node -e "console.log(require('./tools/redesign/gate/scenario.cjs').scenario(require('node:path').resolve('private/redesign-build/harness')).messages)"
node --test private/redesign-build/harness/task-system/tests/test_rules_kept.js private/redesign-build/harness/task-system/tests/test_install_profile.js
node --test --test-name-pattern="core/AGENTS.md names|every rule|the queue guide|working rules point|install hides|agents.cjs links" private/redesign-build/harness/task-system/tests/test_lean_flow.js private/redesign-build/harness/task-system/tests/test_rules_kept.js private/redesign-build/harness/task-system/tests/test_install_profile.js
node --test private/redesign-build/harness/task-system/tests/test_rules_kept.js
if ((git -C $b rev-parse HEAD) -ne '5f9b068dae8eeb356b73da6ead79c9a5d102c14a' -or (git -C $b status --porcelain)){throw 'Check tree'}
git -C $b revert --no-edit HEAD
if ($LASTEXITCODE) {throw 'Revert failed'}
git -C $b log -3 --format="%H %T"
if ((git -C $b rev-parse 'HEAD^{tree}') -ne '64158a271a86638fc72d422444f954dd1793316b'){throw 'Tree mismatch'}
git -C $b diff --exit-code 4f34a14931f46ddfc81992a68f82b73935fefd42 HEAD
node tools/redesign/gate/gate.cjs 4f34a14931f46ddfc81992a68f82b73935fefd42 (git -C $b rev-parse HEAD) --repo private/redesign-build
node --test --test-name-pattern="Codex approval|original rules|active rules" private/redesign-build/harness/task-system/tests/test_uninstall.js
# Private input under private/redesign-logs/build-cut-guide. Use the recorded revision in each case.
# upgrade.txt 5D21F8375FB2E1D3216B7311B2995B0BFBA385E710F8D486B3274590132A9A1A
# probe.txt 25B3B72A584DB505F39823EEA52C9C650F11E0994F30B1F760A724EDD649946B
# active.txt EB0C7991424E6AB6329F6F58CE04AD15CCE8F7E354DF3011705C29A22990E6E7
# policy.txt 702137ACE323D54F1C5069FB374EE85B7576D2F51193390A7649B994CAB78D92
# Run the body between the here-string markers via node on stdin.
# For the parent probes substitute HEAD^ for HEAD while on the trial.
# Upgrade stopped on dev. Probe and active tested both parent and trial.
# Policy checked both generations of rules after the decision.
# The revert log is empty because git diff --exit-code returned no differences.
```

Private logs under `private/redesign-logs/build-cut-guide/`. Wall time includes any interruption.

File | Exit | Seconds | SHA-256
---|---:|---:|---
active-change.log | 1 | 12 | `b2537dceba5cbeb71370f734cae0b3bacd6717d3ce3acaa3fa3f370c940ce741`
active-parent.log | 1 | 12 | `6304eadc2d5bef987c6106d6db9f4e4587255787aa073719735eda38ce95d60d`
before.log | 1 | 8 | `a9a7469118703577774bb38581d8a7e1d3e2eace8f5cc901f3688bdbcff9d223`
change.log | 1 | 7 | `07214d20345fa226c50abf856074e30d96ba8158258f14f5f1fde026e2dfce79`
check.log | 0 | 7 | `9e1e0d56169095f21206e8a6a41c72d53aee375578fe35e6a87549748316e6af`
direct.log | 0 | 6 | `73512d6b6ff8d652f4980aa8e2fe6d8df93ce71e52433b36d441057439ff6588`
gate.log | 0 | 46 | `9bfa952535dd5c54d88f32d42f8d277c13f5e2a94272022c8204ab87172fb19f`
help.log | 0 | 2 | `897426ce336841b7804116820f6a1370cddbaa3d9f43dd94c3d91b977c3e4083`
messages-before.log | 0 | 18 | `7dd44fafc8f0c7b31a73fcfa2e24d943596c26106691a27e79524e9f428edc54`
parent.log | 1 | 7 | `43e54acd6e56295ddd1732f5425b1698ed74dc412246b9d6c734a6f105d19bf5`
restore-direct.log | 0 | 8 | `9e709a79882ababd41b89110226541427365e7f4293f6164a74b87a77cb60062`
restore-gate.log | 1 | 53 | `8b09998b17502d193de43361282fa0839c233b04a26e8afa9c0a1b2c5dcad8b1`
restore-suite.log | 0 | 252 | `3de8ab1e560319533b354d6cd4817f25a8f21ed63ee46bd7cc4af565b990a53e`
retained-gate.log | 0 | 41 | `8c1061073fb83cc93958151f63a348a44af1d19c71dbbb901b74e24504762737`
retry-before.log | 1 | 2 | `ba7a53753e01f57501e9c3ff6405327ee6ccc575d4c6cfb2ec875edbaa8274a4`
retry-check.log | 0 | 2 | `b8187fa8e7735e77f2bdb765d8c4dbd401c69ba48b382228285236dc11d3cc46`
retry-direct.log | 0 | 6 | `dc469a5414130f6a93805a05e9e033cd62f34b52455021e1094eca3744f12a27`
retry-gate.log | 0 | 44 | `be97f07523a6620058b872a2e01a935eea2bfb015f6a6a7bf5982b4682a7e54d`
retry-suite.log | 0 | 327 | `3e7df19a3739cbf4ae0e20e698a3a258f719274d9d593b081351e7a49d75517c`
retry-upgrade1.log | 0 | 7 | `48b578ae389babcb7cf6c7475685819ebc3a1584ff871ad5788c0d069c093996`
retry-upgrade2.log | 0 | 6 | `caf50a4f58a0c52e6591f3dbbbd39d122873a3203619ed134bf1e4727b699cf1`
retry-upgrade3.log | 0 | 6 | `9250cc3fdf7922044a11e9ada858d8b31903b2fde0b774d179899e81d6b88a9c`
revert.log | 0 | 0 | `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855`
rules-active.log | 0 | 6 | `2a4058b0810ff1b11270cd0918a45032223c7e7f1f425a1ee434c36a547d325e`
rules-before.log | 1 | 2 | `b3c822c3e2ab6f412905bc18903acfb3582dd8b9cc0c5fd00907f492bc9ed0ea`
rules-check.log | 0 | 2 | `5265e23bd003868d2c30e9e9f803325b845780a6f6babe7eca9dfe34c6ee01d7`
rules-check2.log | 0 | 2 | `615245fa663a8d59bfc048c4d329b19d034fb4ab69c4d9b634135df6ef13d8d2`
rules-direct.log | 0 | 5 | `7fc7b3f45c769bd25805ca346398d1160fbb0dd874dffeb7eea73c4481f3c90b`
rules-gate.log | 0 | 43 | `3b5f3f4609ab07717dcaebd3985954f91d6c43c250d614c8392cba77c15d7f37`
rules-suite.log | 0 | 202 | `3e7df19a3739cbf4ae0e20e698a3a258f719274d9d593b081351e7a49d75517c`
rules-upgrade1.log | 0 | 6 | `136d1b5abf7de2ed44168ed03ad0cd8d2bb63d04785b0a682f4607535643133f`
rules-upgrade2.log | 0 | 6 | `adb8a22f9bb5adbd8e52439096e89f0b79c64ea16e97221466977e4a6ae49967`
rules-upgrade3.log | 0 | 7 | `67433eab2215c76928d18a5b0c8076023c9fee995455295e60849df2e7b581df`
suite.log | 1 | 450 | `cedd4186726531ab291f44b52128f65da61992867a87d79d70f986f7a0f3f9f5`
upgrade.log | 1 | 3 | `51c5190c5fb0dc5a5563d5563c308df763b45a422b88ea2365ca3d680d429a52`

</details>
