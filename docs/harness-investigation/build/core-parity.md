# Practical checks against current development

The isolated redesign at `019c08055afb3acf1da5b6f5e7e2455ee9841df6` passed the retained [current development cases](current-dev.md). The lead adopted these changes for the isolated comparison. This [request](../../../task_list/queue/core-parity.md) covers local behaviour. It cannot settle model cost, deployment or the release decision.

## Differences that matter

- **File size**. Development refused growth to 801 lines. The [research rules](../../../task_list/queue/RULES.md) keep size warnings on the redesign. The write hook warned on all seven added extensions. Ordinary copies involving production code still blocked closure. Both builds kept an untouched 1,200-line `large.cc` and a pre-existing change to `old.js` out of Files. The commit made during the task counted. The one existing production file over 800 lines in the redesign, `scripts/lib/install-lifecycle.js`, stayed at 1,209 lines. Its SHA-256 on both checkouts was `0455479d9ef344b4f5cc34765278ad29e9db72a29cc068232750d8ba1d4b04c3`.
- **C++**. Dev and the corrected redesign recognised `.ps1 .psm1 .inl .cc .hh .cxx .hxx` for scope, size and duplicates. Growing one inline fragment took a source from 800 to 801 combined lines. Finish and its record warned for that source alone. Repeated, circular and missing includes did not inflate the total. Dev checked the audit command. Redesign has no such command. Its `oversizedFiles` inventory returned the same source. The redesign measures nesting for JavaScript and Python. It now states that C++ complexity and dead code are unchecked, both alone and beside JavaScript.
- **Snapshots and locks**. Both versions used ignored snapshots despite blocked Git metadata. Both recovered an older Git snapshot and removed it at finish. Dev warned and limited the record to claimed paths if both stores failed. As [previously tested](board-integrity.md), redesign refused to start in that case. Removing a snapshot before a verified finish kept the task open. A stray unreadable folder was reported and skipped. A folder hiding tracked or required work stopped capture or verification. Transient Windows permission errors recovered. Permanent denial reached the caller. Both concurrent stage updates survived.
- **Large assets**. Dev and redesign skipped reading a matching 5,000-byte asset at capture and finish. The tests detected 5,001 bytes, a later change to 4,999 and a missing file. They rejected quoted or incomplete pointers and read code normally. A size-preserving asset edit can still escape detection. Review found that even a commented LFS rule could mask an ordinary file. Redesign now asks Git which paths actually use the filter. A comment or override leaves the file visible. If the attribute check cannot run, the optimisation is off.
- **Scope and state**. A named session gets one first file even with unrelated changes. A commit or compaction gives it no second free file. Anonymous writes use Git status. Two pending edits or explicit redirects required scope immediately. Quoted examples did not count. A peer got its own first file. Parallel copies stayed in their own records before and after the peer committed. The explicit copy exception remains excluded. With an unwritable hook log the dispatcher allowed reads, warned on size, enforced scope and allowed Stop. With writable state each adapter reminded once per open task.
- **Guidance and checks**. Codex printed the absolute quoted task command for its own build. The two guides explain waiting, handover and an editing pause. A typo and a new file warned at begin. A glob and an existing path did not. Named totals, numeric skips, zero errors and exit 0 passed. A bare total failed on first submission. Positive pytest, unittest and TAP counts kept the task open on retry, even after a successful check.

## What failed first

The original redesign read unchanged LFS bytes and listed the matching file. It accepted a failed check and rejected valid named totals. It missed seven extensions, combined C++ size and unsupported-language notices. Unrelated dirt consumed the first write. Shell redirects escaped scope. A forced hook-state failure produced no diagnostic. The original guide, refusal and path checks failed. The private logs ending in `-before.tap` record these cases. Two LFS helper assertions initially lacked the new helper. The independent byte-read and Files assertions failed as well.

The first summary replay used dev's record format. I restored the redesign's attribution check and reproduced both summary failures in `summary-before2.tap`. The first dev size probe matched the whole record, including the project inventory. I narrowed the check to Files and size warnings. The original log shows the file only in the inventory. A bad relative path prevented the next scratch invocation. I reran from the repository root. The initial scenario invocation through standard input did not enter the runner. I called the main block explicitly and checked the output for all eight scenarios.

### Review corrections

The first review at `2e5357f` identified four further problems. I reproduced them before the next four commits.

1. If a regular file occupied `.git/harness-session-files`, the gate silently allowed untracked writes. A missing session history now requires a matching task when the gate cannot record the write. The diagnostic names the cause and suggests claiming the file or repairing access. Both adapters allowed a listed file, allowed the first write after repair and refused the next file.
2. A verified command with `--max-errors=1` was rejected before it ran. The check now judges the process separately. The human summary parser also recognises Node's `ℹ fail 1`.
3. A commented or overridden LFS rule hid a normal file. The effective-filter check above covers both cases.
4. PowerShell treated `Set-Content -Path a.js,b.js` as one target. Both this form and two quoted arguments to `Add-Content -LiteralPath` required scope. A comma inside one quoted filename stayed literal. These checks cover explicit target names. They do not evaluate arbitrary shell expressions.

A second review at `87f1929` caught a transition missing from the first repair. A listed write succeeded while Git tracking was blocked. After repair, the next existing, unlisted file was allowed. Both that case and a blocked secondary store failed in my replay. The correction saves claimed paths in the board's protected snapshot folder when Git history storage fails. Both clients now refuse the unlisted second file after repair. If neither location can preserve the session, the gate refuses even a listed write. The ignored fallback file persists after task closure to preserve scope across commits.

## Reproduction

The controller started at `fa0c83e1368b569b8ae0b2954582c63872ce6f73` on `candidate` with unrelated planning, benchmark and board edits. I used the installed CLI to claim task 235 and ordinary task 111 in `private/core-parity-build`. Only the experimental harness changes entered those build commits. The clean detached worktrees live in `private/core-parity-logs/<step>`. The first parent was `133014a9f28c3eeaf58c9544933375ff53992189`. Each following row uses the preceding commit as parent.

| Step | Commit | Direct passes | Suite passes | Comparison |
|---|---|---:|---:|---|
| lfs | `8c0187da697abe6dcf5aa475739d737445c0677d` | 7 | 389 | PASS |
| summary | `1a72e038679499b50d694f6c16522719c74e3c91` | 4 | 390 | PASS |
| lang | `2477ce8389f20944cd2136c1a2463fbea36d25c4` | 6 | 393 | STOP |
| inline | `db6b4c6a77158d4eb1ffd539b3e3008844618a62` | 6 | 393 | PASS |
| scope | `b87945c72e44504df8f5a7a78b6a0358007fd531` | 13 | 397 | STOP |
| anonymous | `b719c4c31537a10fd3cf45eee615dc2b1d52bb92` | 13 | 397 | PASS |
| state | `f1ef45e8f6149993da36926e865b5802eab4710a` | 5 | 398 | PASS |
| guide | `b1bdf25bbbc7e6fd90bc693055759e4abc5e9484` | 9 | 401 | PASS |
| paths | `2e5357fadd517cac68f7c93587327e445e76fd4f` | 5 | 402 | PASS |
| tracking | `d5a268c4ac6a5b727c01513b6b05a7846f4a31b4` | 16 | 404 | PASS |
| runner | `89d49ddc458fb761631db5886a377b02505af910` | 6 | 405 | PASS |
| attrs | `6be3125130968560268f340bb66f3b1251e2ccab` | 8 | 406 | PASS |
| lists | `87f192909d7f9f7c5b1fb4f5e059285b98aa10f4` | 13 | 407 | PASS |
| recovery | `019c08055afb3acf1da5b6f5e7e2455ee9841df6` | 13 | 408 | PASS |

Each row's direct tests and suite exited 0. Every suite skipped the two `test_install_version.js` cases requiring separate installation history and version tags. No retained practical case was skipped. Each step comparison preserved 13 of 13 behaviours. Both STOP rows exited 1 for a fourth nesting level. Separating the include scan and filtering anonymous peer paths restored three levels. Both corrected versions passed against their immediate parents and the last passing versions. All other comparisons exited 0.

From the controller run these commands for each detached build. The step prefix names `.txt` for commits and exits, `-direct.tap` for the selected tests, `-suite.txt` and `-gate.txt`. The direct logs name the cases. Run selected files under `harness/task-system/tests` with `node --test --test-reporter=tap --test-name-pattern="<case names>"`. The corresponding files are `test_lfs_files.js`, `test_lean_flow.js`, `test_verified_check.js`, `test_finish_inputs.js`, `test_lean_hooks.js`, `test_patch_rebuild.js`, `test_stop_once.js`, `test_instruction_load.js`, `test_rules_kept.js` and `test_lean_checks.js`.

```powershell
$build = "private/core-parity-logs/$step"
$before = git -C $build rev-parse HEAD^
$after = git -C $build rev-parse HEAD
node tools/redesign/gate/gate.cjs $before $after --repo $build
node tools/redesign/run-harness-tests.cjs $build
```

Use `private/core-parity-dev` at `90e0bd3f65e5d0b8573f17d85ee03d6bcea5554d`. In `harness` unset `ECC_TASK_FLOW`. Run `node --test --test-reporter=tap` with the [inventory](current-dev.md) files plus `test_commit_note.js`, `test_fast_scenarios.js` and `test_harness_invariants.js`. The initial run passed 129 of 131 and exited 1. I had redirected `HARNESS_STATE`. Two tests read from the clone's own state instead. With that override removed, `test_patch_rebuild.js` and `test_stop_once.js` passed all ten tests. The remaining 121 passed on the first run. In a scratch home with spaces `node tools/validate.cjs` passed all 22 checks. The dev order selection passed 12 tests three times. All these successful commands exited 0.

The dev scenarios matched all eight reference transcripts. For redesign, run dev's `task-system/tests/scenarios/run.cjs` in the scenario folder with `HARNESS` set to the absolute target harness root. I piped the source to `node -` with that constant replaced and the main block enabled. I compared actions and outputs. S1 closed one task. S2 separated peers. In S3 the original refused both writes. The repair allowed the first and required a task for the second. S4 enforced scope on CommonJS. S5 rejected the unsupported exception and blocked copies. S6 reminded both clients once per task. S7 finished without dev's optional commit prompt. S8 kept UI edits out of the API owner's file and passed all five integration checks. This local flower fixture used no hosted model. Away messages, optional commit prompts, the older lint hook and exact guide wording remain outside the lean comparison.

For the order checks start in the target's `harness/task-system/tests`. Repeat these three times for the final build and for the earlier build at `2e5357f`. On the earlier build leave out `session tracking|neither session|both clients|quoted comma|`. I also piped dev's `test_session_page_changes.js` to `node --test-name-pattern="transient lock" -` from this directory each round. The earlier build passed 27 plus one each time. The lists build passed 31 plus one each time. The retained build passed 32 plus one each time. Dev's canonical path and simulated access-denial cases passed on the redesign as well.

```powershell
$cases = "second begin waits|claim rechecks|interrupted claim|truncated index|snapshot|baseline|custom cache|peer closing|checkout at begin|a lock folder|stays refused|concurrent stage|interrupted publication|helpers can begin|finish --commit refreshes|full status sees|a staged change|status rebuilds interrupted|parallel copies|pending files|dirty files belong|session tracking|neither session|both clients|quoted comma|explicit shell|commit does not|each runtime refuses|another open task gets"
node --test --test-reporter=tap --test-name-pattern="$cases" test_board_integrity.js test_lean_flow.js test_lean_checks.js test_lock_retry.js test_session_page_changes.js test_shared_queue_session.js test_finish_inputs.js test_lean_hooks.js test_stop_once.js
```

I replayed dev's `test_own_files.js` three times each on `2e5357f` and `019c080`. The target root was the detached copy. SessionStart through the dispatcher replaced dev's separate snapshot hook. I omitted the check for dev's extra line counting peer changes. The exact Files assertion stayed in place. All nine cases passed in each round. The final suite and repeated order tests cover the affected paths and the new refusal checks. The large-file probe used `queue-fixture.js` with a tracked 1,200-line `large.cc`, a dirty `old.js` and a commit adding one line to `a.py` after begin. Files contained only `a.py (+1 -0, 2 lines)`. The probe also sent a Write of 801 lines for each extension through `file-size-gate.js`. The asset-read probe wrapped `fs.readFileSync`, counted only reads of `same.bin` and asserted zero across capture and finish.

The [original comparison](../../../tools/redesign/gate/README.md) on the detached build used `node tools/redesign/gate/gate.cjs c423e6b $after --repo $build --final`. It exited 0. Behaviours rose from 12 to 13 of 13. Measured production lines fell from 28,366 to 18,348. Estimated reading fell from 5,952 to 3,526 tokens. These are static measurements. No saving in actual model use follows. The size scan `node --expose-internals tools/redesign/3-code/measure.cjs private/core-parity-logs/paths` passed with the same two findings at depths four and two. The size module did not change after that run.

The private evidence index `private/core-parity-logs/sha256-recovery.txt` gives paths and SHA-256 for 128 files including the failed runs. Its SHA-256 is `A3886DB2104407D3FF026BD7BD352CCC9FE3A4F04D52ADAD95A3D2F95769ADE8`.

The initial restricted shell failed to start with Windows error 5. Approved host commands ran the probes. The lead identified the independent reviewer as OpenAI `gpt-6.3-astra` at high effort in `/root/parity_review`. The lead assigned OpenAI `gpt-6.3-astra` at high effort to `/root/parity`. Worker tokens and cost are unknown. No benchmark model calls, installation, live migration or publication occurred.

## Independent review and integration

The independent reviewer repeated the five earlier failures on `87f1929` and confirmed the repairs. After the further recovery fix at `019c080`, the reviewer confirmed the second-file refusal on both adapters and the refusal when the fallback store was corrupt. The lead approved retaining this revision in isolation.

I closed the scratch record with zero new duplicate blocks. The local tool could not check unused JavaScript because knip was absent. The scratch record and board metadata stayed in the disposable checkout. I verified the 128 log digests and advanced the clean `private/redesign-build` from `133014a` to `019c080` with `git merge --ff-only`. All 15 changed files matched the detached worktree byte for byte. The harness tree is `c5385917d5625601c5d7974a97fa17c0aa477e90`.

On the retained checkout both commands below exited 0. The suite passed 408 tests and skipped the two installation-history checks. The comparison again passed all 13 behaviours with the same measurements. Git reported the checkout clean. Installation, release approval and any change to the 800-line policy remain separate decisions.

```powershell
$after = git -C private/redesign-build rev-parse HEAD
node tools/redesign/run-harness-tests.cjs private/redesign-build
node tools/redesign/gate/gate.cjs c423e6b $after --repo private/redesign-build --final
```

The additional integration logs in `private/core-parity-logs/` have these SHA-256 hashes.

| Log | SHA-256 |
|---|---|
| `retained-final.txt` | `22F94C1DE11B3319E6BD3EA139E9F2519133A0AE8F16871AC2DB50FBD3D42D01` |
| `retained-suite.txt` | `39C89C7324C5F57551878C06E530CE933E51416728DC496ED6C4885D3988BDC2` |
| `retained.txt` | `BDF88E9CA5DF1897F79490826FB872D14860F68AECB377608883FC38FE0339CB` |
