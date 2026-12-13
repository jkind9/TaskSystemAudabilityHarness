# Overnight 119 | Morning decision

**Keep dev in place. Test the corrected argument parser on its own next.** Dev silently dropped the first of two prerequisites. The repair kept the dependent item blocked until both results were committed. Take the parser and tests from **59f7f31**, including the fix for the empty-wait message. The earlier parser commit alone lost that guidance.

The combined run passed **236 of 236** checks. A separate set passed **17 of 18**. Its one failure also occurred on untouched dev in this lab. The unresolved case requires a folder outside every repository. No live client ran. There is no quality ranking, savings estimate or promotion decision here.

## What ran

The session began **13 December 2026 at 22:09:48 UTC**. Evidence closed at **22:45:26 UTC** after 35 minutes 38 seconds. The cutoff was 14 December at 06:09:48 UTC. Timing includes retries and waiting for tests through report preparation. The final board write and local commit follow this timestamp.

One unattended lane worked serially in `private/overnight-119` on `study/overnight-119`. The initial queue had 15 waiting and no runner. Only the exact setup pause was released. No later hold appeared. At handover the report was the final claim, with zero waiting. See the [session page](../docs/tasks/SESSION.md), [ledger](../docs/tasks/results.jsonl) and [task records](../docs/tasks/done/). Each record number is one less than the item number.

| Source | Commit | Harness tree |
|---|---|---|
| Dev baseline | `c423e6bfdc340fa17f584050b0f4f4b2425f33fe` | `b274ab2d6148f3c4a2dc8ddd69624e7bd5b544b8` |
| Frozen candidate, read only from outer Git | `054c56c6ed3f71c217e979b32774074eb9b083db` | `482b6f3748a499780488025ef537c9271d695c80` |
| Lab integration | `59f7f312b00c9429b4cd7149dc9614a83f47f634` | `630d761f6576bc27dcb75d4ed6ca20ab56cad06a` |

“Adopted” means the offline prototype passed its local controls. The command column gives the test entry point from the lab root. Prefix test files with `node --test --test-timeout=120000`. The linked JSON files give the exact argument lists, child exits, outputs and input hashes. They describe each checkpoint at the time it was tested. Counts overlap across rows.

| Item and revision | Verdict and proof | Command or test file | Observation and limit |
|---|---|---|---|
| n01 isolate · 839c9a9 | [Measured](n01-isolate.md) | `git rev-parse HEAD:harness` and `harness/task-system/tests/test_board_context.js` | 13 passed in a copy. The board resolved inside the lab. No remotes, redirected files or installed links. Smoke coverage only. |
| n02 meter · f3d46ca | [Adopted](../docs/tasks/checks/01.json) | `study/meter.test.cjs` | 2 passed. Continuous and reset streams both yielded 34 requests and 1,678,689 reads. The reset final alone missed 647,269. The actual interrupted tail is unknown. |
| n03 grade · f6ee5b6 | [Adopted](../docs/tasks/checks/02.json) | `study/grade.test.cjs` | 4 passed. Scores stayed 3 and 4 despite 5/5 tests. The grader checked archive eligibility, inherited files and exact lines. No historical grade changed. |
| n04 arguments · c000a62 | [Adopted](../docs/tasks/checks/03.json), corrected in [n14](../docs/tasks/checks/13.json) | `harness/task-system/tests/test_lean_flow.js` | 37 passed. Both waits, ordered checks and quoted child flags survived. See the original digest mismatch and later regression below. |
| n05 closure · 9805f45 | [Adopted](../docs/tasks/checks/04.json) | `harness/task-system/tests/test_lean_checks.js` | 19 passed. A delayed baseline preceded readiness. A timed-out direct child exited. An absent baseline blocked adoption. Descendant cleanup is unproved. |
| n06 ordinary · 9fa3d30 | [Adopted](../docs/tasks/checks/05.json) | `harness/task-system/tests/test_verified_check.js` | 8 passed. One successful execution kept zero in exports and defaulted missing display values. Empty proof, exit 3, a false comparison and stale inputs failed. Trusted scripts and declared inputs only. |
| n07 recovery · e0c30e9 | [Adopted](../docs/tasks/checks/06.json) | `harness/task-system/tests/test_board_context.js study/frozen.cjs` | 17 passed. Both frozen trees omitted the rule. The repair restored it or required lookup. A decoy failed takeover. The grant file is a simulation. |
| n08 style · 77646cb | [Adopted](../docs/tasks/checks/07.json) | `study/style.test.cjs` | 3 passed. Fixed examples distinguish false success, missing caveats, a forwarding wrapper and a broken caller. No reader timing or general prose assessment. |
| n09 context · b58bc3b | [Adopted](../docs/tasks/checks/08.json) | `study/context.test.cjs` | 2 passed. All four layouts recovered the late failure and moved rule. Repeated board text was zero bytes. Logs were synthetic and available in memory. |
| n10 publish · 5191c3b | [Adopted](../docs/tasks/checks/09.json) | `study/publish.test.cjs` | 3 passed. The first commit held the board and one result. Retry after a lost acknowledgement kept one commit. Peer work survived. Dedicated fixture ref only. |
| n11 route · eee7ed2 | [Adopted](../docs/tasks/checks/10.json) | `study/route.test.cjs` | 4 passed. B qualified, pinned A waited. Shared pool copies gave no extra capacity. Disabled by default. No real allowance or dispatch. |
| n12 reviews · 25d547d | [Adopted](../docs/tasks/checks/11.json) | `study/reviews.test.cjs` | 4 passed. Two simulated approvals missed a duplicate. Two shared false alarms were disproved. Unavailable evidence held the decision. |
| n13 stock · 04f92be | [Adopted](../docs/tasks/checks/12.json) | `study/stock.test.cjs` | 3 passed. Eight distinct unstarted cells, file fallback, changed grader and missing meters checked. No client schedule was activated. |
| n14 integrate · 59f7f31 | [Adopted](../docs/tasks/checks/13.json) | `harness/task-system/tests/test_fast_scenarios.js` then the 30 files in `argv` including `study/integrate.test.cjs` | 2 smoke checks passed. Combined retry passed 236, failed 0, skipped 0 in 338.99 s. The supplementary failure remains open. |
| n15 morning | [Measured](morning.md) | `git status --short -uall`, `git diff --name-only c423e6b..HEAD` and the four checks below | 14 prior result hashes matched. Two claims reproduced from a clean export. No outside-repository test was possible under the lab boundary. |

## Two checks a new reader can repeat

1. **Dependency order.** In [test_lean_flow.js lines 529–570](../harness/task-system/tests/test_lean_flow.js#L529), the fixture commits B first. C cannot begin until A also has a committed result. The child receives literal test flags and quotes. [The owner-condition test at line 22](../harness/task-system/tests/test_queue_gate_recovery.js#L22) checks both rejection and the example the user needs. See [check 13](../docs/tasks/checks/13.json) for the combined run.
2. **The migration remains unsafe.** [The packet and independent check](../study/reviews.cjs#L34) rebuild the synthetic schema and insert the same email twice. In [check 11](../docs/tasks/checks/11.json) find packet `bf2bed292296`, Juniper receipt `d2b8092aa` and Alder receipt `645725a35`. Both approved. SQLite accepted the second row. Keep the old migration in this example. [The test](../study/reviews.test.cjs#L13) requires two misses.

I exported the files from 59f7f31 with Git line-ending conversion off. All four checks below passed from that export. Use Node 22.23.5 with built-in SQLite, local Git and empty temporary homes. The following PowerShell session keeps scratch work under the lab. Run it in a fresh shell from the lab root. The full comparison runs from the lab root and also needs the two frozen objects in the outer local repository and tar.

```powershell
$env:TEMP = $env:TMP = (New-Item -ItemType Directory -Path (Join-Path .git ([guid]::NewGuid()))).FullName
$env:HOME = $env:USERPROFILE = (New-Item -ItemType Directory -Path "$env:TEMP/home").FullName
$env:APPDATA = $env:LOCALAPPDATA = $env:HOME
$env:CLAUDE_CONFIG_DIR = "$env:HOME/.claude"
$env:CODEX_HOME = "$env:HOME/.codex"
$env:GIT_CEILING_DIRECTORIES = $env:TEMP
$env:GIT_CONFIG_NOSYSTEM = '1'
$env:GIT_CONFIG_GLOBAL = 'NUL'
$env:GIT_ALLOW_PROTOCOL = 'file'
$env:GIT_CONFIG_COUNT = '1'
$env:GIT_CONFIG_KEY_0 = 'core.autocrlf'
$env:GIT_CONFIG_VALUE_0 = 'true'
$env:GIT_AUTHOR_NAME = $env:GIT_COMMITTER_NAME = 'Overnight 119'
$env:GIT_AUTHOR_EMAIL = $env:GIT_COMMITTER_EMAIL = 'study@example.invalid'
node --test --test-timeout=30000 --test-concurrency=1 --test-name-pattern="repeated options|unquoted or empty|two approvals miss" harness/task-system/tests/test_lean_flow.js harness/task-system/tests/test_queue_gate_recovery.js study/reviews.test.cjs
```

## Failures, repairs and gaps

- **Receipt freshness.** The result file hashes all agreed with Git. Of 13 coding receipts, 12 input manifests matched the corresponding committed blobs. Check 03 used unfiltered Windows bytes. Its Git input digest does not match the normalized commit. Keep that original evidence. [The rerun](../study/integrate.test.cjs#L135) compared all three files directly with tree `dcd03e7353240fee383033f796799b88f995638d`. All 37 passed again. Future checks should record both working and committed byte identities and verify the latter before release.
- **Failures worth retaining.** The initial parser suite had 36 passes and one Git discovery failure. Bounding discovery at the scratch directory fixed the fixture. Three old closure controls failed on premature readiness, no deadline and missing proof. A first recovery run passed 7 of 8 because the new baseline guard blocked recovery of an already published receipt. The correction rechecks the saved command, inputs and receipt. The first comparison copy omitted a script library and failed before measuring either product. The first combined run passed 235 of 236 in 328.43 s. The parser swallowed the helpful empty-wait example. The corrected version keeps single-value validation in the queue and rejects an empty repeated value in either order.
- **Supplementary run.** After the combined suite I ran `node --test --test-concurrency=1 --test-timeout=90000` on `test_lean_nospawn.js`, `test_followup_queue_reports.js` and `test_board_scope.js` in `harness/task-system/tests/`. Of 18 checks, 17 passed. [Board scope line 76](../harness/task-system/tests/test_board_scope.js#L76) expects no repository ancestor. Its temporary folder is under this lab. The same suite on exported dev passed 3 of 4 and failed at the same assertion. Leave that case open until an authorized isolated folder outside a repository is available. No existing assertion was weakened.
- **Component comparison.** Both dev slots gave identical results. Swapping the lab and dev between slots preserved each result. Both frozen products accepted conflicting goals and missed a standing rule. The parser alone fixed the argument checks. Restoring each old component in turn lost its own observation. The closure comparison uses source ordering. The delayed process test supplies the execution evidence. The [controller](../study/integrate.test.cjs) and profile hashes are in check 13. This is a local Node comparison with routing fixed and no model.
- **Unproved boundaries.** The ordinary proof path cannot discover an unlisted dependency or establish the truth of invented observations. Optional dead-code analysis was unavailable when knip was missing. No tool was installed. The child timeout test covers a direct child, with a shortened test deadline. Authority assumes a trusted controller and serial access. Without the fixture grant file the legacy takeover path remains. Long rules require retrieval. Publishing covers one dedicated result and rejects hooks and overlapping edits. Crash points are injected exceptions. No general concurrent publication guarantee follows.

## Work, bytes and cost

The same cue, failure text and rule survived first use, repeat and restart in the [context fixture](../study/context.test.cjs). Every layout returned 501, 0 and 501 board bytes. Check 08 lists each channel in order as board, procedure, tool output and recovered text.

| Layout | Total UTF-8 bytes including retrieval | Lookups |
|---|---:|---:|
| Inline procedure, full log | 79,319 | 0 |
| Targeted procedure, full log | 60,997 | 2 |
| Inline procedure, bounded log | 20,067 | 2 |
| Targeted procedure, bounded log | 1,745 | 4 |

These counts cover the same required fixture facts. They exclude actual host context and reader effort. The meter replay uses invented message splits with the example totals. Ambiguous boundaries and missing output block comparison. **Actual fresh input, cache reads, cache writes, output tokens, provider allowances, prices and all-attempt cost are unknown.** No savings claim is supported. Neither native client received a study assignment. The hooks emitted local test output. Client acceptance, compaction behavior and reader comprehension remain unknown.

## Simulated decisions

- **Routing.** A had 36 session points and −2 weekly points after reserves. B had 14 and 10. When B had stale data or lacked a required tool, the selector held the decision. In the separate two-arrival example, fixed default chose A then held, eligibility and cost chose A then B, and remaining room chose B twice. A shared in-memory ledger cannot establish durable reservation recovery. No actual worker outcome is known. Keep routing off.
- **Reviews.** Both scripted answers used separate copies of the same question and data. Juniper challenged the export and Alder approved it on packet `eac6213d8430`. Running the caller returned one instead of zero, so the dissent blocks acceptance. On the sound variant, a working export disproved both alarms. The forwarding helper was optional only after equivalent behavior on both callers. The inaccessible export, wrong line and missing second reply remain unresolved and need evidence or a human decision. Each complete simulated pair assigns 6 units to each reply and 3 to reconciliation, 15 invented units per case. The eight logged pairs total 120 such units. Actual review time and spend are unknown. The scripted pair gives no evidence of real reviewer independence or added value.
- **Stock.** [The offline contract](../study/stock.cjs) covers two ordinary and two queue tasks for each of two clients. Five minutes per cell gives a ceiling of 40 worker-minutes for one pass or 120 for three passes including the first, before setup and review. Those are planning assumptions. Client builds, fixture identities, holdouts, calibration, price and a hard monetary limit remain open. All eight cells are unstarted.

## File and board audit

The first 14 commits account for 72 paths. They comprise 44 board files, 18 under `study/`, nine under `harness/` and the isolation report. This handover adds the morning report and record 14. The product changes are `checks/complexity.cjs`, `checks/deadcode.cjs`, `task-system/lean.js`, `task-system/verified-check.js` and `task-system/board-context.js` under `harness/` plus their four test files. The board holds 15 cards, 15 records, 13 coding receipts, one session page and one ledger after closure. Use `git log --reverse --name-status c423e6b..HEAD` for the path list per item. The prepared n01 card retains its original blank `waits_on` field with a trailing space. Local cursors, journal, lane, scratch homes and temporary repositories stay outside commits. No raw campaign inputs were copied.

**Next decision.** Review the corrected parser diff and its three focused checks. Decide whether to commission an independent offline fixture for quoted owner reasons, both prerequisite orders and interruption during closure. Keep the other prototypes separate. No pending queue work requires a new claim. Any live comparison, install, push or deployment requires a separate decision.
