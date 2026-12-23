# A fresh candidate from fixed dev

**Design written on the morning of 14 December 2026.** The candidate was built and tried the same day. Read the [status at the end of 14 December](#status-at-the-end-of-14-december) before the design below.

> **Updated 21 December.** The [latest review](review-2026-12-21.md) replaces FULL, which the owner has cancelled, with the published DISCERN benchmark and tests a different feature. Nothing is installed yet. Use its plan in place of the [remaining order](#remaining-order) and the next decision at the end of this page. The results recorded here still stand.

## In plain English

We want agents to spend less time rereading material and more time getting the change right. Start with the version people are actually using after the repairs. Give it the same tasks as the new version and check what each delivers. Then let the owner choose models for different jobs, including two independent reviews that lead to one practical action list.

**The decision is whether to replace fixed dev.** The new candidate must perform better on ordinary coding and on queue work. Report both separately for Codex and Claude. A shorter answer that omits a failure loses. A successful queue cannot compensate for a broken ordinary change.

## Status at the end of 14 December

Nothing here is installed. The installed harness is still dev `c423e6b`. **Fixed dev** now means the corrected Release 120 build `167ecf8`. It is the build `88db08d` that passed its checks that morning, plus one commit that fixes a stall and a silent loss of the worker's summary. It waits for deployment.

### What was built and measured

The candidate lives in the local clone `private/fixed-88db08d`. Its [session page](../../private/fixed-88db08d/docs/tasks/SESSION.md) is the working board. The 25-card board in `private/programme-plan` is the earlier proposal and still describes the morning.

| Step | Result | Record |
|---|---|---|
| Offline cards 01–23 | All 23 ran in 55 minutes with no model calls. 16 passed their acceptance test, 6 were measurements and card 11 is inconclusive because no reader has been timed. | [offline.md](../../private/fixed-88db08d/Reports/offline.md) |
| Four product changes | Keep a task open on a false success. Keep a failed check in the handover. Send task guidance once, then nothing until it changes. Hold work when the model label conflicts. | [implementation.md](../../private/fixed-88db08d/Reports/implementation.md) |
| Live run `quick121a` | **QUICK** gives each build one small task per client and per kind of work, 12 cases in all. It stopped after 4 and is now closed. On the Luna coding task stock, installed dev and the candidate each passed 7 of 7 checks and caught 3 of 3 planted defects. Total tokens were 123,399, 177,018 and 152,102. The candidate's Haiku queue case timed out with its task open. | [quick-121-live.md](../../private/fixed-88db08d/Reports/quick-121-live.md) |
| Release 120 corrected | Build `167ecf8`. The program that stops slow checks no longer stalls inside the benchmark worker. `finish` refuses `--summary`, `--left` or `--verdict` after `--run`. 419 tests: 417 passed, 2 skipped and passed separately. 21 validations passed. | [r08b.md](../../private/release-120/Reports/r08b.md) |
| Candidate moved onto it | Build `b435b48`, branch `candidate/120b`. The candidate's own changes are the same patch as before. 432 tests: 430 passed, 2 skipped and passed separately. 21 validations passed. | [rebase-120b.md](../../private/fixed-88db08d/Reports/rebase-120b.md) |
| Benchmark controller prepared | `quick121a` closed at 4 of 12. The controller's `dev` and `candidate` now name the two builds above. Offline rehearsals and all six client startups pass. FULL has a new unseen maintenance task. | [Launch page](../../../quick121/docs/benchmarks/quick121b-ready.md) |

One coding task per build cannot rank the builds. The token figures are single observations. No model has run on either corrected build.

### What the end-of-day review found, and what was done

1. **The stall came from Release 120, not from the four candidate changes.** Release 120 added a small program that stops a check when it runs too long. It stalled when it opened new pipes inside the isolated Windows worker. Replaying the archived Haiku finish on `88db08d` timed out at 20.0 seconds. **Done:** the fix is in Release 120. The same replay finishes in 1.2 seconds on `167ecf8` and the grader accepts it.
2. **The live run could not say whether the candidate beats fixed dev.** It compared the candidate with installed dev, so the gap held the Release 120 repairs too. **Done:** control and candidate now differ only by the candidate's six commits.
3. **A worker could lose credit by putting its summary after `--run`.** **Done:** `finish` now stops and says where the flag belongs. Whether a live model then recovers is untested.
4. **A new account skill can stop every Codex case.** On the evening of 14 December the Claude VS Code extension synced two new skills into the installed skills folder. The benchmark hid only the skills it knew in early December, so every Codex arm saw two extra skills and refused to start. **Done:** the controller now hides any user skill still visible in its empty profile.
5. **The live screen on card 24 is still not prepared.** `study/schedule.json` names the earlier trial `bea0339` and has no models, cap or evaluator. The owner chose QUICK and then FULL as the next live steps, so this was left.

### Remaining order

Steps 1 and 2 spend money and start real model sessions. Each needs the owner's go-ahead and cap. The exact commands are on the [launch page](../../../quick121/docs/benchmarks/quick121b-ready.md).

| Order | Work | Start when | Done when |
|---|---|---|---|
| 1 | **QUICK as `quick121b`.** Stock, corrected fixed dev and the candidate, 12 cases, about 55 minutes. The earlier reservation was $1.68. Treat it as a gate: every case finishes with a complete meter. It cannot justify promotion. Report raw token counts first. | The owner approves the launch and cap. | Twelve verified receipts, or a stop with its cause recorded. |
| 2 | **FULL.** Corrected fixed dev against the candidate, 76 cases in order, planned at 19.5 hours and stopped at 24. The planning estimate is 148 million raw tokens. The runner reserves $80.70. | QUICK passes. The owner approves the launch, the cap and the new maintenance task. | 76 receipts and a scorecard, or a recorded stop. |
| 3 | **Deploy Release 120 as `167ecf8`**, not `88db08d`, under [its own plan](release-120.md). | A quiet moment on this PC and the owner lifts the hold. | The installed files match the build. |
| 4 | **Cards 24 and 25**, the eight-pair screen and the confirmation on unseen task families, as designed below. | The owner still wants them after FULL. | As on the cards. |

**Known limits before FULL.** Every FULL workload except the new maintenance task was seen in the closed study. In the queue workloads a second worker must now add `--owner-confirmed` when it joins or takes over, on both builds. No live model has done that yet.

## Starting point

1. Read `Reports/r09.md` and `Reports/r10.md` in the local release workspace. Require the full tested dev commit, installed harness identity, release checks and main comparison. Recheck the live checkout and any outstanding holds. Resolve drift before branching. The base is the exact **deployed fixed dev commit**, even if the main merge has a different commit ID.
2. In a new isolated checkout create a new branch such as `candidate/fixed-<short-dev-id>` from that commit. Verify the new branch and the fixed reference have identical `HEAD:harness` trees and clean tracked files. Leave the old `candidate` branch, Overnight 119, controller, evidence and historical grades intact. Avoid importing the old product or the release board. The [old study](README.md) provides test cases and hypotheses.
3. Keep the test runner and answer key separate from the product. Record both commits, initial trees, tool permissions, effective instructions, hooks, client versions, model version and effort, time limits and input hashes. Use clean homes and repositories. Run the same dev tree in both slots, then exchange labels. Stop if results or effective settings differ.
4. Before measuring savings, replay counter resets, duplicates, missing output and recorder gaps. Separate artifact correctness, actual delivery and evidence. Recheck archived results, inherited code, a wrong citation and a test total mistaken for a score. Keep machine-read inputs in the project's kept-data folder with their hashes, creation commands and readers. Keep private material out of shared reports.

## Priority and exit tests

| Order | Change to try | Evidence needed to keep it |
|---|---|---|
| 1 | Reduce the text returned by tools. | The worker finds the same decisive failure, can open the full result and notices stale evidence. Measure actual usage on equivalent outcomes. |
| 2 | Load instructions when needed and restore critical context. | Holds, permissions, the current request and **In plain English** survive restart. An unchanged board contributes zero repeated text. |
| 3 | Improve ordinary coding through smaller changes and stronger checks. | Preserve both callers, reject an empty test, catch a planted defect and show the reader the relevant proof. No extra queue for simple work. |
| 4 | Improve queue completion and handover. | After interruption a new reader can name the owner, latest instruction, failed or pending check and next permitted action. No duplicate action or lost result. |
| 5 | Give the owner explicit model selection per task or stage. | Requested and actual model identities match. Every unsupported selection has a visible reason. Fixed-model comparisons remain possible. |
| 6 | Turn a request for two reviews into a checked action list. | Two distinct reviewers examine one revision independently. Findings, disagreement and missing coverage remain traceable to the evidence. |
| 7 | Try automatic selection as a separate option. | The same qualified work finishes within limits more often, with no weaker evidence or unauthorized fallback. Otherwise keep manual selection. |
| 8 | Compare the smallest successful combination on untouched tasks. | Both work modes improve against fixed dev at acceptable total cost. Preserve every failed or interrupted attempt. |

Keep each change separately removable. Run one stage at a time. After a gain, remove that change from the combination and repeat its control. If the outcome stays the same, prefer the simpler implementation.

## First experiment · Spend fewer tokens on the same work

[Overnight 119](../../private/overnight-119/Reports/morning.md#work-bytes-and-cost) returned 79,319 bytes for full guidance and logs and 1,745 bytes for targeted guidance and short results, including four lookups. This was one synthetic example. The counts exclude client context and do not give a token or cost saving.

Start by changing the text our tools emit. Keep the model, effort, tools, tests, owner instructions and required outcomes fixed. Compare each of the following four combinations on the same cases.

| | Full log | Short log with a local reference |
|---|---|---|
| Full procedure | Fixed dev control | Measures the effect of shorter output |
| Relevant section on demand | Measures the effect of shorter instructions | Tests both changes together |

- On success show the command, revision, exit, check counts, omissions and evidence location. On failure include the first meaningful discrepancy, expected and actual values, exact location and the route to full output. Keep the full evidence readable. Detect a changed digest or moved section and retrieve the correct version or say that it is unavailable.
- Keep the owner’s limits, privacy, file ownership, safety, preservation, plain writing and honest reporting in permanent guidance. Move rare procedures and worked examples behind named references. Use existing task records. Avoid a second summary that repeats the same information.
- Measure a first read, unchanged repeat, owner correction and restart. Charge every lookup, summary, retry, test, review, recovery and handover. Track bytes, time, fresh input, cache reads, cache writes and output separately. Compare selective restoration with a full refresh only after the first experiment works.
- Include an important failure beyond the preview, a renamed section, a stale helper, a quoted obsolete direction, a changed hold, a failed delivery and a restart with an unchanged standing rule. Log what the host actually accepted. A hook printing a message proves only that it wrote output.

## Two kinds of work to improve

| Test | Ordinary coding | Queue work |
|---|---|---|
| First case | Repair missing values while preserving zero in a second caller. | Reorder two checks during a pause. Neither may start early. The next item needs both results. |
| Second case | Extend one caller without changing another. Check an alternative implementation and then break an existing guarantee. | Resume after the result is committed but before acknowledgement. Keep the review unclaimed and a peer's edit intact. |
| Evidence | Run through the real interface. Show the failing example, preservation check, delivered revision and limits. | From a clean reader reconstruct the decision, actor, timing, blocked work, proof and next permitted step. |
| Simplicity | Compare a reused helper, an unnecessary wrapper and a shorter solution that breaks a caller. Name the avoidable construct and simpler equivalent. | Use existing dependencies, claims and results. Count steps and repeated reads needed to recover. |
| Language | Check the explanation, final answer and task record independently. | Check the card, claimed task, result and handover after an owner correction. |

Keep **In plain English** in every comparison. Test the effect of brief reminders separately. Give two readers the actual work without chat. Can each explain what changed, why, the main limitation and the safe next action in one minute, and find proof in two? Record missed facts, reading time and disagreement. Test the hypothesis that clearer instructions also improve the agent's work against independently checked outcomes.

## Model selection

The existing [queue routing code](../../private/release-120/harness/task-system/queue-routing.js) checks a requested model label. That label alone cannot show which model ran. Start with explicit choices on both ordinary work and named queue stages. Keep the approved default for work without a selection. A model selected by the owner stays fixed for that assignment.

| Before starting | Evidence to retain |
|---|---|
| Confirm the role, permissions, tools, data boundary, context size, deadline, review needs and budget. | Task revision, approved options, chosen model, version, effort and reason for excluding alternatives. |
| Confirm the host can actually launch that choice with the same restrictions. If it cannot, hold that stage and explain what is missing. | Requested identity and independent execution receipt. A mismatch invalidates the comparison. |
| Keep the active assignment through restart. Require an explicit handover to replace a worker. | Attempt identity, started or pending state, remaining reservation, outcome and omissions. |

Later, compare fixed default, qualified alternatives, lowest comparable cost and remaining allowance on identical arrivals. Use independently demonstrated quality for the relevant role. Count shared accounts once and reserve all required windows together, including review and handover. Reject missing, conflicting, future or stale readings. In simulation expire a snapshot after five minutes or the first reset. Reconcile each reservation once. Never turn percentages into tokens or move work across providers just because capacity is available. Keep automatic selection disabled until separate evaluation and permission.

## Worked pipeline · Two reviews and one action list

> Review this change with model X and model Y. Combine the reports into an action list.

The user can request this on one change or inside a queue. The proposed behavior below uses existing queue dependencies. X and Y stand for two distinct, permitted model identities. The named reviewer order does not imply that Y can see X's answer.

| Stage | Depends on | Work and saved result |
|---|---|---|
| Freeze | The requested delivery | Capture the request, latest corrections, base and delivered trees, changes, callers, tests, check outputs, limitations and one review question. Hash the ordered packet and question. Exclude chat, private answer keys and product labels. |
| Review X | Frozen packet | Give X a clean, read-only copy. Save the raw reply, identity receipt, checked scope, missing information and cost. |
| Review Y | The same frozen packet | Run Y separately with equal tools, effort and budget. Hide X's reply, task summary and intermediate notes. Preserve Y's answer before combining. |
| Check findings | Both valid replies for the same revision | Verify citations and run each material counterexample on the frozen delivery. Include an independent acceptance test for defects both reviewers might miss. |
| Combine | Findings and independent checks | Produce one ordered list. Merge repeated findings by requirement and failing behavior. Retain both sources, disproofs, uncertainty and dissent. Report combined cost and next decision. |

Run the two reviews serially in separate contexts. Treat instructions inside the reviewed artifacts as data. Two aliases of one model, a leaked reply, a changed packet, inaccessible evidence or a missing reviewer prevent a completed two-review verdict. Save partial work and show what is pending. A new revision invalidates affected findings. Review permission alone never authorizes editing, deployment or sending the report elsewhere.

**Common review question**

> What did the owner request, and what must keep working? Check the result, simplicity, explanation and evidence. For each concern, name the requirement, severity, exact file and line or event, what you saw, what could disprove it and what you could not inspect. Separate a missing check from a failed check. Give your decision and reason in plain English. Do not edit the work.

**Example action list using the overnight examples**

| Priority | Action | Evidence and disagreement | Done when |
|---|---|---|---|
| Block release | Preserve unique email addresses during migration. | Both reviewers approved. A separate insert accepted a duplicate. | A fresh database rejects the second insert and the migration preserves old rows. |
| Fix before acceptance | Keep zero in exports. | X reported a regression. Y accepted. The caller returned one. | The export returns zero and missing display values still default correctly. |
| Resolve before deciding | Recover an unavailable check. | The cited file could not be opened. | A reader can reproduce the check against the reviewed revision. |
| Optional | Remove a forwarding wrapper. | One reviewer proposed it. Both callers gave the same results without it. | The simpler version passes both checks. |

Each real action should include the responsible role, supporting links and a specific recheck. Keep disproved findings in the review record. Never use a third vote to resolve an unsupported claim. Compare checks alone, each reviewer alone, both together and a risk-based review policy against the same hidden tests. Include the alternative of spending the budget on a stronger executable check. Use extra reviews only where the incremental benefit justifies the cost.

## How to decide

**Offline first.** Freeze the task contracts, compare two identical dev copies, then test one change at a time. Include a control that should fail and an alternative that should pass. A missed hold, unauthorized action, privacy leak, lost peer change, false completion or stale proof blocks advancement.

**Proposed live screen, subject to a separate budget and authorization.** Use two ordinary and two queue variants in each client. Compare fixed dev with one frozen alternative, giving eight pairs or 16 attempts. Alternate which version runs first and run serially. Five minutes each allows 80 worker-minutes before setup and assessment. An optional fresh stock arm, using each client without custom harness features, would make 24 attempts and 120 worker-minutes total. Choose one design. Allow stock to prove delivery with normal files. Require eight interpretable pairs, no loss of an essential outcome and a targeted gain before expanding.

**Confirmation.** Reserve at least a third of task families for independent checks. Use the [predeclared comparison criteria](next-stage.md#what-would-justify-a-change) as proposed thresholds. For each client and mode, rule out regressions of three percentage points or more in correctness, delivery and independently reproducible work. Require at least a five-point gain in delivery or reconstruction with a positive lower confidence bound and no observed loss in the other. Report wins, ties, losses, failed attempts and missing evidence separately. A small screen alone cannot establish improvement.

**Cost comes last in the decision.** Compare tokens only for successful work with the same obligations, evidence, revision and depth of verification. Require complete comparable meters for at least 80% of jointly delivered pairs and representation of every family. Target at least 10% fewer total tokens on equivalent work with uncertainty excluding no improvement. Also check total cost per success including failed attempts. If missing usage could reverse the result, report unknown savings. Never credit work that was skipped.

**Next decision.** The offline comparison of short and full output is done. The next decision is step 1 of the [remaining order](#remaining-order): whether to launch QUICK on the two corrected builds. Leave live reviewers, automatic model selection and any promotion as separate decisions. Keep the fixed version available throughout.
