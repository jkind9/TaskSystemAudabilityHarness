# Remove the bundled catalogue · build-cut-catalogue

Keep the five cuts in the private build. They removed 534 files. The comparison counts production code in selected folders only. That count fell by 39 lines, from 28,809 to 28,770. Reading held at 3,432 estimated tokens. The same 12/13 behaviours passed throughout. The missing safeguard for unclear results still matters.

Each commit follows the one above. Each gate passed. Each suite passed 452/454 with two history skips. All 15/15 upgrades from dev preserved test settings and generated hooks on both clients. Removal restored 7/7 files each time. An extra upgrade kept the owner's own choice of the retired style name. We tested scratch homes only. A setting changed after installation to match an old default exactly may be indistinguishable from that default.

| Change | Commit | Focused checks on parent and change |
|---|---|---|
| Starting point | `64b196dbad8164fb6c0de211b2ddc08e04ec9062` | |
| 83 slash commands and their 83 generated copies | `087c47be0e6b919209689cf5dee2c5ccf6486e4b` | 15/16 to 16/16 |
| 155 skills including night-shift | `07357ac705606071843facad0fb773ad1c5c0125` | 15/16 to 16/16 |
| 50 agents and their project linker | `cd0dcffd2395452657542bda11d277d40a180808` | 14/16 to 16/16 |
| 79 Markdown rules | `e9a9db991e47a95731b5415408ab1577fe61d675` | 15/16 to 16/16 |
| Output style | `9ef56f6bc7d9044908d90ab643cc403fb35be5b1` | 24/26 to 26/26 |

Commands went first because some called skill scripts. Removal used named file patches after a blocked bulk Git command. The first command check found empty generated directories. Clearing just those empty directories fixed it. The first rule check tried to open the missing web folder. Its replacement verifies that no Markdown rules ship.

The skill parser test went with the retired continuous-learning tool. The broken-link test now uses scripts. Override and personal file checks replace listing checks. The agent body comparison and unknown-agent case served only the retired renderer and linker. Both clients now have a personal agent test. The style test checks fresh and existing choices. The version test still requires separate history. The comparison below covers the last pair.

[Request](../../../task_list/queue/build-cut-catalogue.md) · [Task 188](../../../task_list/done/188_step_4_remove_bundled_skills_agents_commands_rules.md) · [Owner direction](../../../task_list/queue/STEERS) · [Runtime, input hashes and history skips](build-setup.md)

Parent `e9a9db991e47a95731b5415408ab1577fe61d675`

Change `9ef56f6bc7d9044908d90ab643cc403fb35be5b1`

| | Parent | Change |
|---|---:|---:|
| Promised behaviours that held | 12 of 13 | 12 of 13 |
| Text to read, about tokens | 3432 | 3432 |
| ... working rules | 950 | 950 |
| ... queue guide | 0 | 0 |
| ... messages in the scenario | 2481 | 2481 |
| Words per sentence | 8.9 | 8.9 |
| Sentences over 25 words | 6 | 6 |
| Flagged phrases | 1 | 1 |
| Words in the records and page | 298 | 298 |
| Code lines, without tests | 28762 | 28770 |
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
node --test private/redesign-build/harness/task-system/tests/test_install_profile.js private/redesign-build/harness/task-system/tests/test_uninstall.js private/redesign-build/harness/task-system/tests/test_instruction_load.js
node --test private/redesign-build/harness/task-system/tests/test_install_profile.js private/redesign-build/harness/task-system/tests/test_uninstall.js private/redesign-build/harness/task-system/tests/test_instruction_load.js private/redesign-build/harness/task-system/tests/test_review_regressions.js
git -C $b diff --shortstat 64b196d HEAD -- harness/
# Private input hashes. Run the body of each named here-string via node on stdin at the matching commit.
# agents.txt 78cfc5aa4b9395deb618ec9df425d05353bff77db214d5e712449a49c2f7ef02
# commands.txt aa94265d61e7892154c9e6939e2b4cb14ba37322e92015554bed646d466407d9
# rules.txt 180252de726e054dc99f618ea18cdbc40f6c7a521d8feb8c1b76ab8e96311738
# skills.txt 8b8c78cd551d50d43c842fcd114cf1b91c139352ad162e5bbf5b6d7c21310190
# styles.txt 971da2c13d6d22fe63a776cdee20d27d5b9b663cfb5ab07670835a8df45579f4
# styles-personal added "outputStyle":"plain-language" to the initial Claude settings.
```

Private logs under `private/redesign-logs/build-cut-catalogue/`. Wall time includes any interruption.

File | Exit | Seconds | SHA-256
---|---:|---:|---
agents-before.log | 1 | 3 | `ac15628cfd05d5c27dbd939f2d15f56e4f0a64f884e88b3e038b1f1d3eabc7ac`
agents-check.log | 0 | 3 | `749695aef6aa855b187b0cd6b720ff9f03243f6e3aed8ded40bca12f9c0459a9`
agents-direct.log | 0 | 5 | `25cdeb8209bb52fcd61a01719247c6c0a5f3a3cbbac94efcb0807f231b9756da`
agents-gate.log | 0 | 53 | `0be141ffe709bc7acb635013afa77d820bcf80bfe82f41901b20b092f73a261b`
agents-suite.log | 0 | 238 | `3e7df19a3739cbf4ae0e20e698a3a258f719274d9d593b081351e7a49d75517c`
agents-upgrade1.log | 0 | 6 | `41caba8ea37952080943a3589df8406ef6849135debbe0f49910e55061189d82`
agents-upgrade2.log | 0 | 8 | `5f2eb9359ab86aa85922d6971f5632aebbccbb7fcc21fa100d0395f7f211623c`
agents-upgrade3.log | 0 | 5 | `abf2d1af9e039841927d7d440a55416b945040e4a0762b73b88c5396d9ec6c92`
commands-before.log | 1 | 13 | `66ceb27fe2ddb6bd2c75a6e945b059be09d8204ca5da0f67b8d5c63a3b862804`
commands-check.log | 1 | 8 | `8f1fd78d54cace08078727cff9ddbb4a85eb68194e4721df1e147b4041dfce77`
commands-check2.log | 0 | 5 | `6d58b86854f73fd35709caf2d5ac5fd2fa18f31a78e6e18b97ed20536fe1ae98`
commands-direct.log | 0 | 11 | `88476593e863af79107211f57df9f708a757cd295371a8a084dd191afac81311`
commands-gate.log | 0 | 58 | `d37ecb686a3a1415bbb548bebedfeeeee19fc6107ee0c9f6132618270dd50abf`
commands-suite.log | 0 | 245 | `3e7df19a3739cbf4ae0e20e698a3a258f719274d9d593b081351e7a49d75517c`
commands-upgrade1.log | 0 | 9 | `0c859f4c6693059e2db449d3384f26cfaa5eafc9ed124d0a00bbfe5f7cc74a06`
commands-upgrade2.log | 0 | 5 | `682101faa9d120abe8c0a085915686985d1454051714278ccd73472a898baa67`
commands-upgrade3.log | 0 | 6 | `98c6986565abb5fae9bca701402d147b4840c7717a829d691db1785e1ca5c1b5`
rules-before.log | 1 | 4 | `3b1bfe860bd0c5a1dd026a26c7a6713967b6f4b2a2482f1f37d77aecbd79f24c`
rules-check.log | 1 | 2 | `7dfa1155161949ba2030968293f19b8e5a0b1d96d434a6c305f794ae24f155fe`
rules-check2.log | 0 | 2 | `7bbe92a83c5e45876a883d0f353553c48b1f55fd421e593a38685eb4432bcfb0`
rules-direct.log | 0 | 5 | `d931f054f1e240b4900c7bacff484843bf9a02815c7b2e1a9c267469b10b9b31`
rules-gate.log | 0 | 52 | `8e5c4aad8656fe9f58384c7cf3f3cf393e210898813607f14623e5e9ad7ce225`
rules-suite.log | 0 | 232 | `3e7df19a3739cbf4ae0e20e698a3a258f719274d9d593b081351e7a49d75517c`
rules-upgrade1.log | 0 | 6 | `713bfc03f68e6b53ac12c166f7ceb3591d926376b68bf4808d1064e6dcc1e980`
rules-upgrade2.log | 0 | 5 | `d66a8f854c3604b9ad92631b7fa87865b1386112098e96d3611e2da214813a3d`
rules-upgrade3.log | 0 | 7 | `b6dab0eebcd3ab3928fe01e0426b13a948c8db27dfe9830598fb6319c0761c36`
skills-before.log | 1 | 4 | `78c7179ae6e12bb639f2005cce0155e3b74ffdee5573730ac7744733cfab87d5`
skills-check.log | 0 | 3 | `77b10559c8f231b8a01555133530060c78cd66b704138fbef9770240175641d1`
skills-direct.log | 0 | 9 | `5151aec942c9b797a9a641c025904e7d5d88a1e8b173cda2836ee064fe5d81da`
skills-gate.log | 0 | 62 | `5a864588d6fdc070b0b10c5226f87d8a0d57c40dc61c9f7429c48d2d6e3c7e74`
skills-suite.log | 0 | 343 | `3e7df19a3739cbf4ae0e20e698a3a258f719274d9d593b081351e7a49d75517c`
skills-upgrade1.log | 0 | 8 | `9cd33adfd241728859dbca4a368ef7c1437de5287a1c821a52a820bd1b8ce1ed`
skills-upgrade2.log | 0 | 6 | `b22af5d5a2afef6ba5a5af6bd6068696d3a827f4fee2a6f5dae44367ac87c9ba`
skills-upgrade3.log | 0 | 8 | `5ceeaccc5108d5598c028dd35d1d2bdd2fc4d7a579f3d5ec8ea6b5eed8c47fdc`
styles-before.log | 1 | 4 | `bcb2559f72e253f332ec0dc09253d41188dbf33706c970d131aee6241d6592b3`
styles-check.log | 0 | 5 | `160cd47c2dff055bf3873eca563e6590ad6f127dc0d0778c5e5e5ce617848f64`
styles-direct.log | 0 | 9 | `39003eed0072abaa4f54a399406d03d2c2b287aa93432268962dc4039c7c51dc`
styles-gate.log | 0 | 47 | `c8f3da32ac1eff7ce293c0263e8998fd7b8636d055b61f698a24d6be4fd42d38`
styles-personal.log | 0 | 4 | `13b1a66714fbdb43566b17e4b580166523b48e936333feaf5ce67a5148332662`
styles-suite.log | 0 | 241 | `3e7df19a3739cbf4ae0e20e698a3a258f719274d9d593b081351e7a49d75517c`
styles-upgrade1.log | 0 | 7 | `e6b909c072079bdcfe75e857dca51419d74c36a65e207d59d7c42fda529d484f`
styles-upgrade2.log | 0 | 6 | `5a054e335fa1fad10e4237082cb0e0f5001e70c9d5b44fb202d78e8a2a0ad488`
styles-upgrade3.log | 0 | 4 | `42f418e6683ba66b4a4edb128752ee7ff524bd08f2ac5bf007cd08d111311b33`

</details>
