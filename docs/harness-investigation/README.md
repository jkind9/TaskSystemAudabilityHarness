# Why the candidate did not establish a quality gain

**13 December 2026 · Research and design · Keep deployed.** The frozen comparison ends at **52 of 76 cases**. The last pair is diagnostic only. There is no authorization to resume it or to reopen parallel calibration. No change to either product follows from this review.

**Start here · 23 December.** The [plan for the next version](next-version-plan.md) sets the direction, the order of work and the token budget. Hold `fa2be3b` and build one more version on it: a closing report made from the records, evidence the tool writes itself, and fewer steps. The queue is on the board and waits for the owner's word to start. The plan combines [review A](review-2026-12-23.md) and [review B](review-2026-12-23-candidate-next.md).

**Latest result · 23 December.** The [overnight report](overnight-2026-12-23/README.md) covers a new candidate, `fa2be3b`. It uses about a quarter fewer tokens than fixed dev. Better answers and better auditability are not shown. It is not installed.

**Plan before that run · 22 December.** The [review of the harness, its tests and real use](review-2026-12-21.md) sets out board repairs, one new feature (a receipt that checks whether a comparison is fair) and a published benchmark, DISCERN, to test it. The owner cancelled FULL on 21 December. Its [quick and long replacements](../../tools/discern/README.md) were built and tested on 22 December, including [against Superpowers and no harness](review-2026-12-21.md#other-set-ups). Nothing is installed. The review replaces the order of work below.

**Where things stood · end of 14 December.** [Release 120](release-120.md) passed its repair checks. Its first build stalled inside the benchmark worker, so it was corrected and requalified as build `167ecf8`. Deployment to dev and the review before main are on hold. A [new candidate](new-candidate.md) sits on that build as `b435b48`. One short live run on the earlier builds stopped after 4 of 12 cases and is closed. The benchmark controller is prepared for a fresh QUICK run and then FULL on the two corrected builds. Both wait for the owner's go-ahead. The [status, findings and remaining order](new-candidate.md#status-at-the-end-of-14-december) are on the candidate page. Nothing is installed.

**Completed study.** [Overnight 119](next-stage.md) covered 15 offline tasks in an isolated copy of dev. See the [local morning report](../../private/overnight-119/Reports/morning.md) for results and limits. The same document covers the missed standing rule, case 28 restart accounting, plain English, selective context, remaining allowances and independent reviews. Its [source comparisons](next-stage.md#what-to-borrow-from-other-coding-agents) include Superpowers, Everything Claude Code, Ponytail, Aider, Deep Agents and Pi.

## Executive assessment

The candidate helped some workers write better tests and publish a usable next step. The biggest failures occur **between doing the work, checking it and handing it over**. Both products can lose a check in argument parsing, accept a description that proves little, or spend the rest of a run trying to close a task. A better board cannot help a worker that never gets past the first claim. A correct result on disk can still be unavailable to the next worker. More accepted work, more passed assertions and better evidence often move in different directions.

| Decision question | What the retained evidence supports |
|---|---|
| More correct work? | Across 25 comparable pairs, C won 3 on accepted units, lost 5 and tied 17, including 12 ties at zero. Pooled acceptance fell from 25 to 24 of 65 units. Entire cases accepted rose from 6 to 7. There is no consistent winner. |
| Same for both clients? | Codex went from 13 to 10 accepted units out of 33, all three net losses in queues. Claude went from 12 to 14 of 32, one gain in each mode. A single maintenance case accounts for most of the Claude chart gain. Different effects by client are plausible, not established. |
| Better coding? | Stronger fault detection on two small fixtures per client. Both products delivered all three ordinary repairs. Each had just two strict passes in nine comparable public programming cases, one with a committed closed record. Some mutation credit differences come from rejecting the reference. Both committed Codex migrations failed different additional probes. |
| Better queues? | The candidate published the correct next step on its first commit in both comparisons it reached. Deployed needed repairs in three and left one stale. Candidate steering produced six correct files vs one and more control coverage. Candidate Codex lost both site comparisons. Neither product demonstrated takeover in recovery. |
| More auditable? | Mixed. One candidate delivered three replayable checks. Other correct work lost its summary or never reached Git. Research fell from 9 to 7 supported results out of 12. One was missing work and one missing publication. Reading actual answers removes the apparent Codex clarity gain. There is no general auditability score. |
| More efficient? | A consistent Codex startup reduction of about 4,800 input tokens, with the opposite sign on Claude. Only **two** whole pairs met the scorer's equal-work rule. Their 710,730 recorded savings account for 8.3% of the arithmetic gap between recorded minima. Even these pairs differ in verification depth. The rest cannot be called waste removed. |

The working hypothesis is strongest on inconsistent delivery. The evidence supports **specific losses of audit evidence** and **specific savings**. It cannot establish a general loss of independent auditability or a lower cost for equally good work. Nineteen attempts lack complete meters, the run stopped early, controls are sequential, checkpoints inherit state and the runner changed. A corrected score cannot reveal actions a stopped worker never had the chance to take.

## What to do first

1. **Fix the measuring instrument offline.** Check that hidden tests actually distinguish the user's requirements. Grade the promised delivery and its evidence separately. Replay the rating, archived-item, missing-summary and inherited-work failures before interpreting another chart.
2. **Start ordinary coding and queue work with the same three improvements.** Preserve all check arguments. Bound record closure and make incomplete work explicit. Capture the actual check against the relevant inputs and keep a small example that would fail if the change broke an existing guarantee.
3. **Add two queue safeguards.** Separate steering from taking work. Publish exactly the intended files and the correct next state together. Keep failed attempts and changed decisions reachable. A short handover should say what changed, why, how we know and what still needs attention.
4. **Then reduce overhead.** Trial the smaller Codex catalog independently. Remove duplicate checks only when one witnessed execution supplies all required evidence. Measure the cost of failures and reader effort too. Keep serial execution.

These are testable design choices. The candidate is a source of mechanisms to evaluate individually. Neither a wholesale switch nor a longer instruction file has demonstrated the required benefit.

## Read the investigation

| Document | What to look for |
|---|---|
| [Numbers and definitions](metrics.md) | Reconciliation of 52 receipts, 89 sessions, 11 performance charts and 26 pair comparisons, with eligibility, cutoffs and usage. |
| [Case key, three repairs and maintenance](cases.md) | Cases 5–8 and 41–44. Request, interpretation, actions, evidence, claims and post-hoc checks. |
| [Public programming](coding.md) | Cases 13–16, 21–24, 29–36 and 49–52. Source, commands, Git, hidden failures, additional migration probes and closure time. |
| [Replication and recovery](coordination.md) | Cases 1–4, 17–20 and 37–40. Dependency parsing, publication, stops, controller and grader effects. |
| [Steering and research](queue.md) | Cases 9–12, 25–28 and 45–48. Owner directions, calculations, claims, omissions, readers and costs. |
| [Independent auditability](audit.md) | Why the ratings disagree, what the research numerator means and what can be verified without chat. |
| [Product changes and failure taxonomy](mechanisms.md) | Complete diff map, severity, frequency, confidence, history, field observations, competing explanations and tests. |
| [External research](research.md) | Studies, engineering reports, documented interfaces, contrary evidence and applicability. The case sections include additional sources. |
| [Design and ranked proposals](design.md) | Alternatives, component boundaries, examples, costs, risks and disproof tests. |
| [Review of 21 December](review-2026-12-21.md) | Real use compared with the benchmark, open faults on three builds, and the plan for the next iteration. |
| [Plan for the next version](next-version-plan.md) | The current direction, five changes with their rules, the final test, the budget and the queue. |
| [Second review of 23 December](review-2026-12-23-candidate-next.md) | The candidate part by part, why records with checks still held wrong answers, and a staged test plan. |
| [Review of 23 December](review-2026-12-23.md) | Where the candidate's tokens go, why wrong answers closed as good, what the tests can show, and the ranked proposal. |
| [Proposed evaluation](evaluation.md) | Offline fixtures, ablations, pilot, independent grading, uncertainty, adoption and rejection criteria. |

## Evidence boundaries

D is deployed `c423e6b`. C is candidate `1ab06c4`. The [official dashboard](../benchmark-dashboard.md), [plan](../benchmark-plan.md), [procedure](../testing-procedure.md), [recovery rules](../benchmark-recovery.md) and [viewer definitions](../../tools/benchmark-viewer/README.md) remain the record of the original experiment. This report adds diagnostics and does not change scores. Public summaries omit raw session material. The private receipts, original prompts, per-role logs, scorecards and field-source map require the retained local checkout. A public clone alone cannot reproduce the forensic checks.

Unknowns include the unattempted workload mix, missing usage, exact contribution of each simultaneous change, full command output where the native event omitted it, the effect of real compaction and recovery, human reading time, and transfer to different clients or production projects. The field reports motivate synthetic regressions. They do not estimate product effects. No live model benchmark was run for this investigation.
