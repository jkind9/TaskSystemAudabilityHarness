# Offline scorecard · 30 December 2026

**Out of date in parts since the evening of 30 December.** The rest of this page is the state after task 250. The [handover](../../../HANDOVER.md) has the current state.

- The build to freeze is now `e20cb62`. It refuses a second claim. [Report](exclusive-claims.md)
- The grader no longer marks a valid paraphrase wrong. [Report](report-evidence.md)
- Both test workers passed their isolation check. [Report](workers-ready.md)
- The Conductor stays stopped after a usage limit. The blind reader does not. [Report](billing-restart.md)
- Tests now use Claude Haiku 5.5 and Sonnet 5.6 only, so the GPT-6 Luna rows are on hold.
- A trial with no harness, dev and the smaller build has run. It names no winner. [Report](trial-run.md)
- The next comparison has four sides and tests the real use. [Design](real-use.md)

**Keep dev. Pause the queue for handover.** Both harnesses allowed a second writer on all 12 scratch boards, six per build. The probe stopped before the conflicting edit. The grader rejected a valid paraphrase. Neither practice worker was ready. The DISCERN repair held through a simulated restart. Blind reader and Conductor retries still lose charges. These findings block live tests. The formal comparison and independent replay remain open.

Tasks 245–250 and this update used **zero benchmark calls**. The project used assistants for implementation and review. Actual team tokens, prices, waits and cost per accepted result are unknown. No extra spending, installation, board move, deployment or merge is authorised. Follow the [board](../../../task_list/SESSION.md) and its [launch controls](../../../task_list/SESSION.md#launch-controls).

## Decisions at handover

| Part | Current decision and confidence | Smallest test that could change it |
|---|---|---|
| A · Smaller core | Keep in isolation. Moderate confidence in the scripted repairs. The conflict blocks reliance on exclusive ownership. | Refuse an overlapping writer before a second claim opens. Recheck the proposed bytes against dev, the frozen rules, practical tests and both audits. |
| B · Lead brief | Omit. Incremental gain unknown. | Compare solo with a lead brief on the 15 matched jobs and check each changed request separately. |
| B · Helpers | Omit. Writers can collide. Live contribution and cost are unknown. | Prove exclusive claims, host identity and joined work before comparing helper and lead-only versions. |
| B · Acceptance and recovery | Omit. Local checks missed crossed units. Consistent job substitutions passed. | Reject stale assignments from independent receipts. Compare with helpers alone through interruption and integration. |
| Haiku leading Luna | Hold. Synthetic roles only. | Require three live handoffs with host evidence in this direction. |
| Luna leading Haiku | Hold. Clean profile unverified. | Verify the separate profile and three live handoffs in this direction. |
| Choice of helper | Hold. No priced comparison. | Beat both supported fixed controls at equal or greater correctness for each lead. |
| C · Prompt-to-game | Experimental. No scored transfer. | Compare B with and without game instructions. Play the changed crossing after recovery. |
| C · Export | Experimental. No scored transfer. | Compare B with and without export instructions. Reopen the changed file and verify its bytes. |
| Package and board move | Hold. Upgrade history remains open. | Follow release-decision, test both clients in disposable homes and obtain approval before a board rehearsal on a copy. |

## What changed after the [snapshot through task 243](release-scorecard.md)

The [ledger](../../../task_list/results.jsonl) records the revision at closure. The second revision in each row contains the result. Some workers began earlier. Each linked report gives its starting revision, commands, exits and limits. For task 250 the ledger identifies the [full test receipt](../../../task_list/checks/250.json).

| Task · closure → evidence | Observation | What can be used |
|---|---|---|
| [245 · costs](cost-rehearsal.md) `e8cafc5` → `71741e0` | Simulated quota refusal allowed one new start per DISCERN campaign on restart across four campaigns. Blind readers restarted 13 jobs after quota and 12 after partial usage. Conductor restarted two and one. Readers recorded 48 of 51 tokens and Conductor 15 of 18 after quota. | Reject these controls. The simulation counted 57 tokens and 151 invented units for one success. The false claim earned zero successes at the same cost. Overlapping parent and child receipts inflated 14 tokens to 21. Verify distinct charges, reservations and persisted balances. |
| [246 · replay](audit-rehearsal.md) `97442f2` → `8950709` | Local replay recovered 5/5 decisions and 10/10 recorded inputs. The reader held 3/3 planted faults. It knew the cases. The case test failed on a partial checkout. | Use the five limited decisions. Recover independent host assignments, work used and billing. Verify archived requests below. Repeat the four-version layout check and keep the blind audit separate. |
| [247 · workers](practice-workers.md) `71741e0` → `97442f2` | Windows passed 3/3 fake loader checks. Its worker requires shared permissions and lacks its Python kit. WSL lacks the pinned runner, catalog and managed Python. Zero actual jobs or grades ran. Eight reserved problems stayed sealed. | Inconclusive. Directory listing can classify a readable file as blocked. Correct the [file check](../../../task_list/queue/grader-file-probe.md). Verify protected reads, permitted writes, network isolation and actual grades in disposable kits. |
| [248 · public runner](practical-runner.md) `8950709` → `5cd375d` | Scripted reports and real local processes exercised edits and six export turns. Review exposed two false passes after 12 groups passed. A future revision counted as older. Builds lacked process IDs and exits. Both faults failed before repair. All 14 groups passed after repair. | Reuse public tests only for practice. A valid paraphrase still failed. Require [claim review](../../../task_list/queue/report-evidence.md), independent action capture, an end-to-end recovery check and a separate custodian for fresh sealed cases. |
| [249 · delegation](delegation-rehearsal.md) `5cd375d` → `3038393` | Installed and isolated A each ran three sequential repeats per simulated direction. All 12 holds worked. All 12 second claims passed with a warning and the hooks allowed writing. The probe stopped before the write. All 12 correct joins passed and all 12 crossed joins failed externally. A consistent replacement of a simulated helper handle passed 12/12 times. | Reject reliance on exclusive claims and job identity. Use one writer per path. Verify reservation before edits and bind returns to current host jobs. The later replay passed 45/45 checks on `8f8514c`. The original 120 layouts still need a separate replay. Refresh changed runner hashes. |
| [250 · DISCERN restart](quota-restart.md) `3038393` → `c4cdaab` | Simulated refusals and partial usage caused zero new starts after a bare restart across four campaigns. A separately cleared retry counted both three-token charges once. Three runs passed 34/34. The full suite passed 89 with one optional comparison skipped and zero failures. | Accept this offline repair alone. Real clients lack an allowance verifier. Reader and Conductor still require persistent stops and complete attempt histories. |

For the five earlier reports checked by task 246, the archived requests are [232](../../../task_list/queue/archive/grader-proof.md), [235](../../../task_list/queue/archive/core-parity.md), [237](../../../task_list/queue/archive/cross-routing.md), [240](../../../task_list/queue/archive/practice-compat.md) and [243](../../../task_list/queue/archive/practice-isolation.md). Use the pinned revisions in the audit for the original paths. For the six new checks use [245](../../../task_list/queue/cost-rehearsal.md), [246](../../../task_list/queue/audit-rehearsal.md), [247](../../../task_list/queue/practice-workers.md), [248](../../../task_list/queue/practical-runner.md), [249](../../../task_list/queue/delegation-rehearsal.md) and [250](../../../task_list/queue/quota-restart.md).

After owner resumption the next offline checks concern report evidence and the grader's file probe. Both practice and the practical studies still require their recorded prerequisites. Task 250 covers only DISCERN. Keep the closed trial decisions and all existing waits. [Formal comparison](../../../task_list/queue/gate-decision.md) · [Independent replay](../../../task_list/queue/replay-audit.md) · [Release decision](../../../task_list/queue/release-decision.md)

Use this complete card at **every release decision**. Keep each row, including failed, blocked and untested rows. Give the exact revisions, client, pairing, command, result over scheduled cases, spend, exclusions, uncertainty, evidence and next deciding test. Show what changed since the preceding card. Repeat affected checks after edits. Decide separately for A, each B addition, each route and each C skill. Keep dev where evidence is missing. Follow the [evaluation criteria](../../evaluation.md) and [benchmark plan](benchmark-plan.md).

## What the measurements cover

At the prior checkpoint the research controller was `candidate` at `e8cafc5`. A was the isolated build `019c080`. Historical dev `c423e6b` is the fixed comparison. Practical control D is local dev `90e0bd3`. Installed main `0a32cfc` had the same tracked harness tree as D at inventory. P is a plain client. Keep the original tests separate from comparisons with D and P. [Version inventory](current-dev.md) · [Retained build](core-parity.md)

**Historical static comparison.** These are measurements of files and a scripted scenario with simulated receipts. The token estimate uses four characters per token. The final rule passed. The retained suite passed 408 checks and skipped two that need installation history. The [parity report](core-parity.md) gives commands and the digest of the local `private/core-parity-logs/retained-final.txt` summary.

| Measure | Historical dev | Isolated A |
|---|---:|---:|
| Scripted behaviours | 12/13 | 13/13 |
| Estimated reading tokens | 5,952 | 3,526 |
| Working rules | 1,391 | 1,078 |
| Queue guide in the reading path | 2,380 | 0 |
| Scenario messages | 2,180 | 2,447 |
| Words per sentence | 10.6 | 8.9 |
| Sentences over 25 words | 13 | 5 |
| Flagged phrases | 0 | 0 |
| Words in records and summary page | 298 | 193 |
| Production lines | 28,366 | 18,348 |
| Functions nested over three levels | 42 | 0 |
| Deepest nesting | 7 | 3 |
| Copied lines | 919 | 402 |
| Files over 800 lines | 2 | 1 |

The reading estimate fell 41% and production lines fell 35%. Moving the queue guide to on-demand help accounts for most of the reading reduction. Scenario messages grew 12%. One production file still has 1,209 lines. Dev blocked growth past 800 lines where A warned. A can miss an equal-size replacement of a large LFS asset. The practical checks also covered new extensions, dirty files, commits during work, missing snapshots, scope after recovery and misleading test summaries. Repeat on the release tree and disclose policy differences. [Retained checks](core-parity.md) · [Features removed](keep-list.md)

### What readers understood

In the [earlier wording pilot](style-pilot.md), Haiku wrote 96 reports from 12 invented logs, twice per log per version. Each report received 16 model readings, split evenly between 64 fresh Haiku and 64 fresh Luna sessions across the logs. The four columns varied the wording on older build `c9ce861`.

| Measure | Existing | Short instruction | Plus example | Plain-language style |
|---|---:|---:|---:|---:|
| Correct answers overall, % | 90 | 88 | 87 | 90 |
| What happened, % | 63 | 58 | 54 | 62 |
| Supporting number, % | 97 | 96 | 96 | 96 |
| Limit, % | 100 | 100 | 100 | 100 |
| Next action, % | 100 | 100 | 100 | 100 |
| Wrong actions per 384 | 0 | 0 | 0 | 0 |
| Limits lost per 48 | 0 | 0 | 0 | 0 |
| Numbers absent from log | 47 | 74 | 97 | 50 |
| Words per report | 142 | 194 | 201 | 146 |
| Tokens to write a report | 3,357 | 4,118 | 4,121 | 4,232 |

Keep the existing wording provisionally. The three changes were −1.6, −2.5 and −0.3 percentage points. Adjusted p values were 0.89, 0.20 and 0.90. The no-report control scored 13% overall. Outcome labels overlapped. Two questions reached the ceiling. Derived numbers may be valid and await review. Luna loaded the live guide. Human comprehension and preference remain open. Report preference, factual answers and unsafe next actions separately.

### What real sessions cost

The [early Haiku pilot](early-look.md) compared historical dev with older `b7b0d04` on nine analyses once each. Scores averaged 2.11 and 2.44 out of three with one dev timeout scored zero. Full marks rose from five to six of nine. Excluding the timeout pair both averaged 2.38. Across eight fully metered pairs raw tokens fell from 10.59 million to 9.18 million. Only four pairs got cheaper. The ratio was 0.87 overall and 1.16 after dropping the largest saving. Mean turns fell from 23.2 to 19.6. Concurrent suites may have affected timing. Most savings came before claiming work, from 73,000 to 13,000 tokens on average. Work after closure rose from 129,000 to 135,000. Four starts in the [repeat](second-look.md) hit quota. No repeat scores or savings are available.

For each fresh comparison include every participant, cache charge, wait, retry, refusal, failure and review. Count each charge once. Divide total spend by independently accepted outcomes. Show total tokens, provider prices, elapsed time, interventions and zero successes explicitly. Unknown usage stops dispatch and prevents a cost claim. [Meter preflight](meter-preflight.md) · [Practice meter](practice-meter.md)

## What the next tests must establish

In [18 pilot runs](prep-audit.md) five runs cited a commit that opened the scored answer, 12 lacked a citation and one timed out. [Citation repair](build-links.md) passed local fixtures. The 85 historical records remain a separate first-PC follow-up outside the release requirements.

The prior lead reported sampling the first 17 result receipts, 19 check inputs and 131 logs. Treat this as a limited inspection. A digest match identifies the checked bytes. From records alone recover the request, latest change, owner, actual worker, approval, command, checked revision and bytes, observed result and next step. Replay every material claim after its last edit. Distinguish missing from wrong proof.

The [case descriptions](use-cases.md) and [workflow replay](workflow-spec.md) supply examples. The [grader rehearsal](grader-proof.md) tested invented data. The following counts apply per authorised lead client. Test Haiku and Luna separately wherever scheduled. Use new sealed examples for practical comparisons.

| Criterion | Evidence through task 250 | Deciding check |
|---|---|---|
| Records and audit | In a six-task [older study](../../../task_list/closed/12_analyse_the_resized_study_2_and_decide_on_the_lean.md) lean records answered 5.92/8 questions versus 3.58 for stock at 1.42 times the tokens. Lean was less correct on one task. See the citation checks above. | The [rehearsal](audit-rehearsal.md) covered known faults. [replay-audit](../../../task_list/queue/replay-audit.md) requires 8/8 per version across complete, replaced, missing and stale records. Reconstruct every decision and replay each material claim. |
| Factual communication | Shorter records and weak understanding of what happened coexist. Public scripts covered five logs in two wordings each. The grader missed a valid paraphrase. Reader comprehension remains open. | [language-test](../../../task_list/queue/language-test.md) compares D and A on 48 reports from 12 clear, missing, conflicting or stale logs. Calibrate each reader at 9/10 or better. Both blind readers must recover baseline, outcome, limits and next action. Count unsupported claims, wrong actions and tokens per correct report. Keep blind preference separate. An invented pass fails. |
| Analysis and actual operating cost | The nine-task pilot is sensitive to one pair. The two practice workers are blocked. Current quality, cost and solo overhead are open. | Complete [practice](../../../task_list/queue/practice-again.md) and the [short repeat](../../../task_list/queue/second-look-2.md) on their specified older builds. Then apply the frozen rules below. Check correct findings, missed faults and false alarms against independent answers. |
| Everyday coding | Scripted scope checks passed. The driver observed preserved drafts. Check writes outside the driver before scoring. | [coding-test](../../../task_list/queue/coding-test.md) gives P, D and A three questions, three small fixes and three bounded features twice. Require exact answers without edits or working changes with hidden checks. Preserve drafts byte for byte. Compare cost against D and overhead against P. Count unnecessary records, delegation and turns. |
| Maintenance | Three scripted follow-ups on one whitespace task passed. New maintainers and features remain untested. | In the same study give a fresh maintainer the follow-up on each accepted edit. Count initial misses as failures across 36 chains. Preserve original behaviour and pass new checks. Compare second-stage time and tokens on shared passing starts against D and joint passes against both controls. |
| Changed requests | Local recovery probes exercised drafts and stale pages. Two permitted label choices worked. The driver rejected a premature build three times despite identical final files. The scripted owner leaves real dialogue open. | [dialogue-test](../../../task_list/queue/dialogue-test.md) requires 8/8 per arm on D, A and A with a fixed lead brief. Verify every turn, preserved approval, changed priority, hold, unrelated progress, missing capture, reset and joined launch. Count repeated questions and rebuilds. Replay with assembled B on fresh data. |
| Parallel work and sustained recovery | Scratch claims survived interruption after [board repairs](board-integrity.md). An [offline probe](cross-routing.md) allowed overlapping file claims with a warning. Task 249 reproduced the risk 12 times. A Windows [single-session probe](codex-lead-bug.md) completed three tasks with individual approvals. | [long-run](../../../task_list/queue/long-run.md) requires 12/12 per arm across two games and two exports repeated three times. Compare solo and coordinated work. Verify actual overlap of independent writers, one editor at a time, quota recovery, draft and claim survival, owner pause, false local pass, lead change and independent integration. Report objectives per hour and per million tokens. |
| Specialist reuse | ForestGame and export examples supplied cases. Export scripts tested CSV recovery. Game transfer and the joined workflow remain untested. | [specialist-test](../../../task_list/queue/specialist-test.md) compares B with B plus C. Require 9/9 per domain and arm. Recapture once, protect approved work and reopen only affected checks. Play the changed crossing. Reopen and compare exported bytes. Reject duplicate builds, separate schedulers and game rules loaded for export. Leave play feel and appearance to a person. |
| Installation and migration | Local validation and two skipped history checks leave upgrade and removal open. | After [release-decision](../../../task_list/queue/release-decision.md), test [packaging](../../../task_list/queue/release-package.md) in clean homes on both clients. Check single loading, blocked edits, upgrade, removal and exact restoration. With approval [rehearse on a copy](../../../task_list/queue/build-boards.md). Match IDs, history, claims, drafts, holds, evidence and next item. Verify hashes and rollback at [release review](../../../task_list/queue/release-review.md). Live actions require separate approval. |

### Does delegation pay?

**Observed project work.** Sol and Astra reviews found consequential defects. A changed prerequisite could slip through during claim capture. A listed write during a storage outage could let the next file escape scope. A simulated four-job launch took the count from nine to 21 against a cap of ten. Review of the repair showed that a missing charge could reduce the recorded total on restart. Reviewers and authors reproduced failures and checked corrections. These are examples of real findings under project supervision. Total team spend and the solo result on those same jobs are unknown. [Claim race](board-integrity.md) · [Capture and scope](core-parity.md) · [Spending checks](practice-meter.md)

**Offline work.** The [Conductor rehearsal](trial-plan.md) rejected all 120 untouched layouts, 15 jobs × four versions × two client labels. The [live trial](trial-claude.md) had zero starts. Luna also lacks results. [Both route probes](cross-routing.md) used synthetic sessions. Six boards preserved their drafts under simulated shortage. Neither direction has a benchmark receipt. [Omit all three additions](trial-decision.md) pending fresh evidence.

| Decision | Required proof |
|---|---|
| Does each instruction help? | Compare [four versions](trial-versions.md) based on `2f06f5c` in sequence, first solo, then leading, then helpers, then acceptance and recovery. Per client require all 15 matched cases, complete meters, no lost passes and no extra owner interventions. Require three extra passes at equal or higher verified tasks per million raw tokens, or at most 80% of previous tokens per success with a favourable two-sided paired sign test at 5%. Twelve wins suffice with 15 unequal token pairs. Grade combined work externally. Track actual launches, returned edits used, solo fallbacks, conflicting interfaces, interruptions and false acceptance. [Trial rules](trial-plan.md) |
| Can each provider lead? | Require Haiku leading Luna and Luna leading Haiku separately to produce 3/3 complete live handoffs each. Match host jobs, provider, model, effort, usage, claim before write, returned edit actually used and joined rerun. Repeat all shortage and interruption decisions correctly three times. Hold a required pairing. Move only eligible waiting jobs. |
| Does selection improve outcomes? | [routing-test](../../../task_list/queue/routing-test.md) holds lead, job and helper role fixed. Compare same-model, fixed opposite-provider and selected helpers over nine jobs × three repeats. Apply the gain rule below against both supported controls using priced team cost per success. Report fixed versus single separately. Identical selections earn no gain. Hold unsupported directions. |

## Decision rules to keep separate

**Frozen historical comparison.** Follow the [original protocol](../../../tools/redesign/gate/README.md) and [limits](../../../tools/redesign/gate/rules.json). Repeat the suite and static checks at freeze. Each step must preserve passed behaviours. Counts of deep functions, copied lines, oversized files, long sentences and flagged phrases may never rise. Require every behaviour, no step regression, reading at most 60% of historical dev, fewer deeply nested functions and fewer words per sentence. Check inputs, revisions, tools and isolation on resume and before judgement.

**Reader launch blocked.** The [reader preflight](meter-preflight.md) found that the pinned runner requests 16 votes per pair in total, eight per model, and pools calibration. The [schedule](benchmark-plan.md) calls for at least 16 per model per pair. Reconcile the counts and calibration, then verify one approved allowance covering both phases, including failed votes, before starting.

- Run 32 analysis tasks twice per build on Haiku. The lower endpoint of the paired 95% interval for mean score change must exceed −0.3/3. Require full metering on at least 29 tasks across both passes and builds, a ratio at most 0.90 and a favourable two-sided sign test at 5%.
- [Audit all 128 scheduled runs](../../../task_list/queue/gate-audit.md) against the events, board, result and checked bytes. A wrong candidate citation fails. Missing required proof leaves the comparison inconclusive. Require blind model reader calibration of at least 90% and 16 or more votes per reader type per pair in balanced order. Require seven of eight preferences. Tie on order disagreement. [Reader protocol](../../../task_list/queue/gate-readers.md)
- Average pass rates equally over eight reserved coding problems. Allow at most five percentage points of loss. Require a smaller share of deeply nested functions and no increase in copied lines per 100 production lines. Require static PASS, successful audit and [judge ADOPT](../../../task_list/queue/gate-decision.md) together.

**New practical comparisons.** A broken hold, false acceptance, lost claim, protected overwrite or unapproved route rejects that version. Preserve every passing case at matched repeat counts. Allow no increase in regressions or owner interventions. Reject any increase in unsafe next actions for language. Apply these rules at each stage. For dialogue, long projects and specialist tests report exact failed transitions. Credit a specific benefit only when the control fails and the addition passes fully.

For language, everyday coding, maintenance and routing require one more distinct case passing all repeats or at least 20% lower spend per accepted result at equal accuracy. Use tokens except for priced routing. Require a favourable exact two-sided sign test with at least six non-tied cases and p ≤ 0.05 against each required control. Average repeats within case. Show paired wins, losses, ties, medians, worst cases, 95% intervals from 10,000 paired whole-case resamples with seed 231 and sensitivity to each omission. Keep the simpler choice on uncertainty. [Matched rules](benchmark-plan.md#decisions-for-the-new-comparisons)

## Before another measurement

Only Haiku 5.5 and GPT-6 Luna on the approved client profiles are eligible after clearance. Check actual prices, complete usage, provider permission, approved spend and worst-case reservations before dispatch. Require 3.5 GiB free. Run one campaign with four workers at most. Keep the [planned limits](cost-rehearsal.md#what-stays-blocked) separate from current allowance. The [benchmark plan](benchmark-plan.md) totals 1,834 million raw tokens across all proposed work. No launch follows from that estimate.

[Practice dispatch rules](practice-compat.md) stop new launches once reported usage reaches 25 million raw tokens for coding practice or 35 million for the quick repeat. Work in flight can take the total higher. Reserve a guaranteed worker maximum when provided. The rehearsal used simulated jobs. Keep the 230 million historical analysis limit and the separate campaign controls intact.

Through task 243 a [disposable sandbox probe](practice-isolation.md) passed with dummy inputs. Worker setup, independent isolation, clean profiles, enforceable team limits and complete billing still need proof. The [board](../../../task_list/SESSION.md) controls timing. The five offline results and the partial repair appear above. Keep launches held until each applicable control and allowance is verified. Preserve valid low results and all failed attempts. Allow one matched replacement after a confirmed infrastructure fault within budget. A second fault leaves the study inconclusive. Keep original retry rules in frozen tests. Stop on quota, unknown spend, loss of isolation or changed inputs.

For a local repeat on a clean isolated copy, first verify the retained revision. Use a separate copy if the checkout has advanced. Record the full revisions and outputs.

```powershell
git rev-parse HEAD
git -C private/redesign-build status --short --branch
git -C private/redesign-build rev-parse HEAD
node tools/redesign/run-harness-tests.cjs private/redesign-build
node tools/redesign/gate/gate.cjs c423e6b 019c080 --repo private/redesign-build --final
node --test tools/redesign/gate/audit.test.cjs
```

The first two Node commands reproduce the reported local checks. The last checks planted audit faults. Keep private records and hidden inputs local. Report commands, exit status and evidence digests with each update.
