# Queue session

<!-- task.js plan: start -->
## Project goal

Deliver reliable fixes and bring back In plain English for ordinary tasks and queue items. Keep the new candidate separate.

## Session target

Release 120. Read ../../docs/harness-investigation/release-120.md. Work in order from pinned dev. Prove the repairs before deploying. Review the full difference before merging into main.

## Done looks like

Verify the installed files against fixed dev. Check main after owner review. Save the tested identities and outstanding risks for a fresh candidate.

<!-- task.js plan: end -->

## Queue status

Queue: 0 ready, 0 taken, 2 waiting, 8 done. So far: 8 items, 21 min, token usage unmeasured.

## Now

- nothing running

## Done, newest first

- **r08-qualify Test the complete release and prepare rollback**: adopted (2026-12-14 09:39, task 07, 7 min). All 417 checks passed across the clean copy and the two version tests. Reverting restored the old files and left the other edit alone. Results: Reports/r08.md.
- **r07-handoff Check what the next worker can actually use**: adopted (2026-12-14 09:32, task 06, 2 min). A new checkout saw one result and the explanation only after the work and records were committed. Ignored inputs stayed out and a peer's changes survived. Results: docs/tasks/checks/06.json.
- **r06-proof Tie ordinary checks to the files people receive**: adopted (2026-12-14 09:29, task 05, 2 min). A broken export lost zero even though the screen worked. Two repairs preserved both values. Empty results, a false comparison and a later edit failed verification. Results: docs/tasks/checks/05.json.
- **r05-closure Start only when ready and bound slow checks**: adopted (2026-12-14 09:27, task 04, 2 min). The worker sees the start only after its files are recorded. A stalled analyzer and its child both exited. A retry used the published result once. Results: docs/tasks/checks/04.json.
- **r04-recovery Restore standing rules and respect who may act**: adopted (2026-12-14 09:24, task 03, 3 min). One race test first tried to claim without a runner. It now uses its assigned runner. Recovery restores rules and cancellations, and advice alone cannot claim a job. Results: docs/tasks/checks/03.json.
- **r03-english Restore In plain English on tasks and queue items**: adopted (2026-12-14 09:20, task 02, 3 min). Both records now keep the explanation, finding and limit. The first run passed 56 of 57. Removing repeated placeholders restored the short record. Results: docs/tasks/checks/02.json.
- **r02-arguments Keep every check and prerequisite**: adopted (2026-12-14 09:16, task 01, 1 min). A second check used to erase the first. Both orders now wait for two committed results, and the record keeps the failed check. Results: docs/tasks/checks/01.json.
- **r01-baseline Check the starting point and protect current work**: adopted (2026-12-14 09:15, task 00, 1 min). Both smoke checks passed. A separate example lost the first requirement and both records lacked the explanation. Results: Reports/r01.md.

## Next

- nothing ready

## Waiting on you

- Queue paused: Hold deployment while they work..
- r10-main Merge the reviewed dev release into main: review the full deployed dev to main change and approve the named commits

## Waiting on other items

- nothing

## Standing rules

Read ../../docs/harness-investigation/release-120.md before claiming work. Use one lane and one item at a time.
Use plain English for every task, queue item, finding and handover. Explain what matters to the reader and keep real limitations visible.
Check the board and current permission before each consequential action. Respect later holds and never take over a live session.
Keep experiments, model selection and review pipelines out of the release. Preserve the old candidate, past grades and Overnight 119.
Deploy only after the complete release passes. Keep main waiting for the owner's review. No push or live benchmark.

## Stage updates

### Product to deploy

Deploy 167ecf802d805b2668cf00e36b5e1ce105efb9cd on branch product/120b, not 88db08d. It adds the Windows check stall fix and refuses a summary after --run. Qualification is in Reports/r08b.md. The rollback is to revert 167ecf8 first, then 88db08d.

### Release order

1 Check the baseline. 2 Keep every prerequisite. 3 Restore In plain English. 4 Restore rules and ownership. 5 Bound slow checks. 6 Verify ordinary work. 7 Check handover. 8 Test the release. 9 Deploy and verify dev. 10 Merge into main after owner review.

