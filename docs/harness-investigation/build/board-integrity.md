# Recovering claims and board summaries

**Keep the repair on the isolated redesign at `133014a`.** The [board integrity check](../../../task_list/queue/board-integrity.md) found two ways for a handoff to go wrong. A saved page kept waiting for a commit that had already succeeded. A denied snapshot left a claim that could not certify its work. The isolated build now checks live evidence when it rebuilds the page. It saves the snapshot before taking the item. The installation and development branch stayed unchanged.

A commit still contains the page as it stood before Git confirmed the evidence. The working page can differ immediately after `finish --commit`. Run `queue status --full` after checkout or an external commit. The working page and current task records decide the next action. A static copy alone cannot verify a handoff.

## Reproduction and scope

The [Windows probe](codex-lead-bug.md) and [development inventory](current-dev.md) supplied the cases. On `2f06f5cd0857e5f37552b48ea1f1263aea61d006` the three-marker replay left both dependent pages waiting after their prerequisite commits. Fresh status repaired both. In another repository a status read before a manual commit cached the waiting page. Even full status still waited after Git saved the result, while `next` offered the dependent.

I stopped a page write after one byte with exit 77. The next status read restored the saved stage and kept the draft. During begin the same interruption left a claim before its snapshot. Injecting `EPERM` while creating the Git snapshot folder did that too, with exit 1. A separate Git index lock left the item closed, the result uncommitted and the dependent blocked. The CLI printed Git's failure and instructed the caller to commit the files manually. That case still returns exit 0 for local closure.

Three pairs of simultaneous finishes preserved both assigned files and owners. The existing generated README still listed only an ordinary task. The correction refreshes such an index and preserves surrounding text. A queue without that generated section leaves the owner's README alone. It creates no README on a queue-only board.

## Checks and limits

- Only the cache setup takes a board lock during the snapshot. The checkout scan runs outside it. An early journal entry protects concurrent edits. An existing snapshot is never overwritten. An unsafe ignore file or denied cache stops begin before it claims the item. Fix the named path and retry. Unlike current dev, this design refuses to start without a snapshot. Old Git snapshots still work.
- A ledger means evidence can change without a board edit. Recheck the result, its commit and any verified inputs on each render. Share one check per dependency within that render. The staged-receipt test restored the working bytes but left a different version staged. The dependent stayed blocked until the index matched again.
- Full status reports a rebuilt stale session page. The interrupted-page test preserves the plan. It does not recover an owner plan whose only copy was destroyed. These are local process and filesystem tests. They do not establish operation after hardware failure, on two PCs or inside a host that cannot start PowerShell.

## Step history

Each row compares the preceding clean revision. The first parent was `d6fac0fee8a8c31bb4b6f97473db071ed3298156`. The [step comparison](../../../tools/redesign/gate/README.md#check-a-change) kept 13 of 13 behaviours throughout. Each direct long-work fixture passed. That fixture checks takeover, draft preservation and a changed instruction. The new tests add actual evidence dependencies.

| Private log prefix | Build | Suite passes | Failures | Change or remaining fault |
|---|---|---:|---:|---|
| baseline1 | `bfb506e35a813753f6b87732c17d8af5282eca0c` | 371 | 0 | Moved snapshots. Review found cache collisions and a peer closing during capture. |
| baseline2 | `5f9895c5c04e965d4c49c29073a62a895dfde6c2` | 374 | 0 | Preserved cache files and peer ownership. |
| summaries1 | `bcd6dd657c011d1bc595b3e2c9e91e75b4ed1936` | 377 | 1 | Early refresh copied a placeholder goal into SESSION and hid a later correction. |
| summaries2 | `dd67ef2a3066b8fe90a7f9efc1a1a958d9fd0988` | 378 | 0 | Skip that refresh until the goal is complete. Repeated concurrent starts found a race in round two. |
| cache | `032031f252700dff9dc5a1ce0d4a86471b0c78db` | 379 | 0 | A second begin now waits for the first ignore-file write. |
| reviewed | `133014a9f28c3eeaf58c9544933375ff53992189` | 382 | 0 | Rechecked prerequisites after capture, recognised expired claims and rebuilt a damaged page index. |

Two installation tests skipped each time because these clones lack the separate installation history and tags. Suite exit was 1 for the placeholder regression and 0 for each passing run. Production grew from 18,139 to 18,208 lines. Estimated reading went from 3,415 to 3,425 tokens. No model comparison ran.

From candidate use a clean detached clone at each row. Set `$build` to that folder and `$before` to its parent commit. Each command wrote the corresponding private log with suffix `-gate.txt`, `-suite.txt` or `-long.txt`.

```powershell
node tools/redesign/gate/gate.cjs $before HEAD --repo $build
node tools/redesign/run-harness-tests.cjs $build
node tools/redesign/4-long-work/check.cjs $build
```

Four new or updated snapshot tests failed before repair. Four new summary cases failed on the parent too. I kept both failing runs. The first three order checks on `dd67ef2` gave 16/16, 15/16 and 16/16. The failed start read the new ignore file before the first writer filled it. A regression test now simulates that window. On current dev `90e0bd3f65e5d0b8573f17d85ee03d6bcea5554d`, six selected snapshot, lock and page tests passed in each of three rounds.

Independent review found three failures on `dd67ef2`. I reproduced them on `032031f`. A worker could claim an item after its prerequisite changed during capture. A claim interrupted before writing a record could outlive its expiry in the summary. A truncated page index stopped status. All three new tests failed before correction and passed afterwards. The claim now checks both working bytes and the Git revision again while holding the queue lock. This narrows the race. It cannot lock out unrelated Git or editor processes. Damaged source notes still cause a visible error.

To repeat the order checks, run the following from the clean copy's `harness/` folder. Run the dev line on current dev and the second on the retained build. Repeat each three times. The `retained` logs used the second line before adding the first four name patterns.

```powershell
Set-Location task-system/tests
node --test --test-name-pattern="snapshot|checkout at begin|transient lock|concurrent stage|interrupted publication" test_lean_flow.js test_session_page_changes.js
node --test --test-name-pattern="second begin waits|claim rechecks|interrupted claim|truncated index|snapshot|baseline|custom cache|peer closing|checkout at begin|a lock folder|stays refused|concurrent stage|interrupted publication|helpers can begin|finish --commit refreshes|full status sees|a staged change|status rebuilds interrupted" test_board_integrity.js test_lean_flow.js test_lean_checks.js test_lock_retry.js test_session_page_changes.js test_shared_queue_session.js
```

The retained build passed 20 of 20 checks in each of three rounds. Three more two-owner replays each interrupted a real page refresh and closed two independent items. Both task records retained the assigned session and exactly the assigned file. The ordinary open task remained on the README. The session page listed two done. The two-owner replay exited 0.

To reproduce the two-owner replay use `queue-fixture.js` in a fresh repository. Write a goal and start an ordinary task. Add items A and B, then register both lanes. During A's begin inject `EPERM` from `fs.mkdirSync` only under Git metadata. Claim B in its lane. Save a one-letter draft for each. While publishing a stage note, exit 77 after the first positional write of one byte. Run full status. Compare the open records, attempt files and drafts with their earlier bytes. Finish both items concurrently with their own draft as the result. Verify one row per item and read each done record and both summaries. The local JSON files preserve the injections and before-and-after states.

The [request](../../../task_list/queue/board-integrity.md) used candidate at `9eb666aa667796b60551d823804724cba41f77f3` for the final checks. The parent remained in `private/redesign-build`. I used `private/board-integrity-230-check` for clean commits and `private/board-integrity-230-dev` for current dev. The first two probe logs are `private/board-integrity-230-lz3xuJ/log.json` and `private/board-integrity-230-HzJnlO/log.json`. The remaining logs are in `private/board-integrity-230-logs/`. Its `sha256.txt` lists all 44 paths and SHA-256 values. The manifest digest is `2D6FCAC6CF8754B120C00A8A6458663EDEDDB6D26464A24E903363F2630DB088`.

## Independent review and decision

The lead reported OpenAI `gpt-6.3-astra` at high effort for implementation by `/root/integrity`, snapshot review by `/root/snap_review` and independent CLI checks by `/root/board_check`. The plan reviewer `/root/plan_integrity` used Sol at high effort. These reviews supplied the staged evidence, collision, peer ownership and claim recovery tests. Usage and cost are unknown. The initial sandbox failed with Windows error 5. Approved host commands ran the checks.

The independent CLI reviewer reran all three previous failures on the clean `133014a` build. The expired claim released the item and the damaged index rebuilt. A changed prerequisite stopped the claim without leaving an open record. The retry succeeded. The lead adopted the isolated correction.

I verified the 44 log hashes and advanced the clean `private/redesign-build` checkout from `d6fac0f` to `133014a` with `git merge --ff-only`. All eight changed files matched the tested clone byte for byte. On that checkout `node tools/redesign/4-long-work/check.cjs private/redesign-build` and `node --test private/redesign-build/harness/task-system/tests/test_board_integrity.js` both exited 0. All seven board tests passed. The separate release decision remains open.
