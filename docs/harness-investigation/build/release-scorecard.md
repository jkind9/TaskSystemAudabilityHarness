# Release scorecard

**Keep dev.** On 30 December 2026, through task 243, the strongest result was the smaller core's local behaviour. The largest gaps were independent replay, readers understanding what changed, whole-session cost and whether helpers improve verified work. Resolve those before giving weight to shorter files. One failed hold or false acceptance can disqualify a version on its own.

| Decision | Confidence in the present assessment | What could change it |
|---|---|---|
| A · Keep the smaller core in isolation for validation | Moderate for the local repairs. Release benefit is open. | Pass the frozen comparison, practical tests and both audits on the proposed bytes. |
| B · Keep lead instructions, delegation, acceptance and recovery optional and separate | Low for any incremental gain | Compare adjacent versions. Retain only additions that earn their cost. Recheck the assembled workflow. Decide each provider direction separately. |
| C · Keep game and export skills experimental | Low for transfer to either domain | Prove each skill against the same B workflow on fresh examples, including interruption and recovery. |

Use this complete card at **every release decision**. Keep each row, including failed, blocked and untested rows. Give the exact revisions, client, pairing, command, result over scheduled cases, spend, exclusions, uncertainty, evidence and next deciding test. Show what changed since the preceding card. Repeat affected checks after edits. Decide separately for A, each B addition, each route and each C skill. Keep dev where evidence is missing. Follow the [evaluation criteria](../../evaluation.md) and [benchmark plan](benchmark-plan.md).

## What the measurements cover

The research controller was `candidate` at `e8cafc5`. A was the isolated build `019c080`. Historical dev `c423e6b` is the fixed comparison. Practical control D is local dev `90e0bd3`. Installed main `0a32cfc` had the same tracked harness tree as D at inventory. P is a plain client. Keep the original tests separate from comparisons with D and P. [Version inventory](current-dev.md) · [Retained build](core-parity.md)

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

| Criterion | Evidence through task 243 | Deciding check |
|---|---|---|
| Records and audit | In a six-task [older study](../../../task_list/closed/12_analyse_the_resized_study_2_and_decide_on_the_lean.md) lean records answered 5.92/8 questions versus 3.58 for stock at 1.42 times the tokens. Lean was less correct on one task. See the citation checks above. | [Audit rehearsal](../../../task_list/queue/audit-rehearsal.md) checks recent decisions and planted faults. Then [replay-audit](../../../task_list/queue/replay-audit.md) requires 8/8 per version across complete, replaced, missing and stale records. Reconstruct every decision and replay each material claim. |
| Factual communication | Shorter records and weak understanding of what happened coexist. The pilot cannot establish current comprehension. | [language-test](../../../task_list/queue/language-test.md) compares D and A on 48 reports from 12 clear, missing, conflicting or stale logs. Calibrate each reader at 9/10 or better. Both blind readers must recover baseline, outcome, limits and next action. Count unsupported claims, wrong actions and tokens per correct report. Keep blind preference separate. An invented pass fails. |
| Analysis and actual operating cost | The nine-task pilot is sensitive to one pair. Current quality, cost and solo overhead are open. | Complete [practice](../../../task_list/queue/practice-again.md) and the [short repeat](../../../task_list/queue/second-look-2.md) on their specified older builds. Then apply the frozen rules below. Check correct findings, missed faults and false alarms against independent answers. |
| Everyday coding | Scripted scope checks passed. Routine cost and correctness on new work remain open. | [coding-test](../../../task_list/queue/coding-test.md) gives P, D and A three questions, three small fixes and three bounded features twice. Require exact answers without edits or working changes with hidden checks. Preserve drafts byte for byte. Compare cost against D and overhead against P. Count unnecessary records, delegation and turns. |
| Maintenance | The next edit is untested. | In the same study give a fresh maintainer the follow-up on each accepted edit. Count initial misses as failures across 36 chains. Preserve original behaviour and pass new checks. Compare second-stage time and tokens on shared passing starts against D and joint passes against both controls. |
| Changed requests | Local recovery probes exercised drafts and stale pages. User decisions over a real conversation remain open. | [dialogue-test](../../../task_list/queue/dialogue-test.md) requires 8/8 per arm on D, A and A with a fixed lead brief. Verify every turn, preserved approval, changed priority, hold, unrelated progress, missing capture, reset and joined launch. Count repeated questions and rebuilds. Replay with assembled B on fresh data. |
| Parallel work and sustained recovery | Scratch claims survived interruption after [board repairs](board-integrity.md). An [offline probe](cross-routing.md) allowed overlapping file claims with a warning. A Windows [single-session probe](codex-lead-bug.md) completed three tasks with individual approvals. | [long-run](../../../task_list/queue/long-run.md) requires 12/12 per arm across two games and two exports repeated three times. Compare solo and coordinated work. Verify actual overlap of independent writers, one editor at a time, quota recovery, draft and claim survival, owner pause, false local pass, lead change and independent integration. Report objectives per hour and per million tokens. |
| Specialist reuse | ForestGame and export examples supplied cases. The shared recovery design has a paper replay. | [specialist-test](../../../task_list/queue/specialist-test.md) compares B with B plus C. Require 9/9 per domain and arm. Recapture once, protect approved work and reopen only affected checks. Play the changed crossing. Reopen and compare exported bytes. Reject duplicate builds, separate schedulers and game rules loaded for export. Leave play feel and appearance to a person. |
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

[Practice dispatch rules](practice-compat.md) stop new launches once reported usage reaches 25 million raw tokens for coding practice or 35 million for the quick repeat. Work in flight can take the total higher. Reserve a guaranteed worker maximum when provided. The rehearsal used simulated jobs. Keep the 230 million historical analysis limit and the separate campaign controls intact.

Through task 243 a [disposable sandbox probe](practice-isolation.md) passed with dummy inputs. Worker setup, independent isolation, clean profiles, enforceable team limits and complete billing still need proof. The [board](../../../task_list/SESSION.md) controls timing. After the owner resumes, the five offline checks start with [audit](../../../task_list/queue/audit-rehearsal.md), [cost](../../../task_list/queue/cost-rehearsal.md), [workers](../../../task_list/queue/practice-workers.md), [study runner](../../../task_list/queue/practical-runner.md) and [delegation](../../../task_list/queue/delegation-rehearsal.md). Keep launches held until each applicable control and allowance is verified. Preserve valid low results and all failed attempts. Allow one matched replacement after a confirmed infrastructure fault within budget. A second fault leaves the study inconclusive. Keep original retry rules in frozen tests. Stop on quota, unknown spend, loss of isolation or changed inputs.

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
