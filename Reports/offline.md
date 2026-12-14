# Candidate evidence • 14 December 2026

## In plain English

Keep the shared harness as it is. We have one small change worth comparing. It helps a reader find a failed check in a long list. Across four examples the tool returned 55,434 bytes before the change and 28,324 after it, including both full failure logs. Opening every log made the new path slightly longer. We still need evidence that people or models can use it to finish the same work with fewer tokens.

The [working queue](../docs/tasks/SESSION.md) records the order, decisions and approval holds. An adopted offline test means its stated check passed. It does not switch on a feature. [All outcomes](../docs/tasks/results.jsonl) include the remaining limits.

## The two copies

Use [qualified Release 120](p01.md) at `88db08d860fbde9c946de42a47d8099229121fcf` as the offline control. The owner allowed this before deployment. The installed files still match earlier dev `c423e6b`. Release 120 deployment remains on hold and main reconciliation remains open. The new study lives on `candidate/fixed-88db08d`. Keep the old candidate and its evidence separate.

The [trial](p22.md) at `bea03393c745335a1a7f51b038599cbaa253ff69` adds one 36-line [reader](../harness/task-system/check-output.js). Both clean copies passed the same 415 checks and the two checks that require history. Each passed 21 validations. All [37 study tests](p22-tests.txt) through card 22 passed. The task tool could not scan for dead code because knip was unavailable.

## What changed the decision

| Cards | What the check showed | Decision |
|---|---|---|
| 01–03 | [Four clean controls](p01.md) agreed with labels exchanged. Reading only the last counter missed 647,269 cached input tokens in a [simulated reset](../docs/tasks/checks/01.json). [Thirteen known answers](../docs/tasks/checks/02.json) matched under both labels. | Count every request once. Withhold savings when the records cannot be reconciled. |
| 04 | [Four 200-row checks](p04.md) fell to 1,225 bytes before full lookups. Reopening all four cost 56,659 bytes. A fresh Windows checkout exposed a line-ending fault. The corrected reader retained the late failure and proof. | Compare the corrected command only. Keep the full files and verify current delivery separately. |
| 05–06 | [One targeted lookup](../docs/tasks/checks/04.json) reduced 17,252 bytes to 10,321. [With two failure logs reopened](../docs/tasks/checks/05.json), full instructions and full logs used 118,332 bytes. Short logs alone used 94,808. Targeted instructions alone used 90,612. Together they used 67,088. | Keep the two effects separate. Client delivery of the right section is unproved. |
| 07–08 | [A missed status reply](../docs/tasks/checks/06.json) can advance the reader's position too early. [Six simulated retries](../docs/tasks/checks/07.json) recovered all eight facts. Returned text fell from 78,124 bytes to 22,288. | A reader must acknowledge delivery. A new reader needs the current rules. No change to live recovery. |
| 09–10 | [Testing only the display](p09.txt) missed two export defects. Exercising both callers found both. [Two valid repairs](p10.txt) passed in clean copies. A planted defect and edits after proof failed. | Use the simplest complete repair. Retain the existing verification path. |
| 11 | [Both samples](p11.txt) disclosed the failed export. A false success failed. Neither independent reader has been timed. | Inconclusive. Preserve In plain English. Keep [A](../study/reader-a.md) and [B](../study/reader-b.md) for a blind comparison. |
| 12–13 | [Both finish orders](p12.txt) respected the pause and both commit requirements. [Two retries](p13.txt) found one result. A clean reader recovered eight facts. A peer edit survived and no premature review started. | Keep the existing queue rules. |
| 14–15 | The [task](../docs/tasks/checks/13.json) and [stage](../docs/tasks/checks/14.json) simulations preserved the owner's choice after restart. Unsupported choices, conflicting handovers and wrong receipts stopped. | Actual client selection remains unverified. Keep the default. |
| 16–18 | [Two isolated scripted reviews](../docs/tasks/checks/15.json) missed the same duplicate insert. An independent test found it. A caller check settled a disagreement. The [action list](actions.md) keeps two open citations. [Two reviews and one stronger check](p18.txt) each caught three defects at 90 invented units. Two reviews also blocked a valid change. | Keep dissent and require evidence. No demonstrated reason to add two reviews by default. |
| 19–21 | [Eligibility](../docs/tasks/checks/18.json) excluded a cheaper, underqualified option. [One shared allowance](../docs/tasks/checks/19.json) reserved 16 of 18 units and charged 12 once. On [three invented arrivals](p21.txt), fixed, qualified, price and remaining capacity policies completed 1, 2, 3 and 2 respectively. | No real model ranking follows. Automatic choice remains off. |
| 22–23 | [Removing the reader](p22.md) restored the longer output in both orders. The [schedule](../study/schedule.json) reserves eight pairs. The [rehearsal receipt](../docs/tasks/checks/22.json) records checks on invented returns only. | No client launched. Independent assessment and actual costs are outstanding. |

## How to check the comparison

Use the study checkout on Windows with Node 22.23.5 and Git 2.56.1.windows.1. The [contracts](../study/contracts.md) list D1 through D4 in order. The [rehearsal](../study/benchmark.test.cjs) takes a clean copy of the frozen grader from Git. A separate reader sees inputs without the answer key. The controller compares scores with the key and rejects an altered grader. The usage example charges the timed-out and interrupted attempts as well as the success. The prices are invented. A missing meter must leave cost unknown.

```powershell
git diff --stat 88db08d bea0339
node --test study/combine.test.cjs
node --test --test-concurrency=2 --test-reporter=spec study/benchmark.test.cjs study/meter.test.cjs study/grade.test.cjs
```

This checks the mechanics of scoring. A separate evaluator still has to supply unseen tasks and judge the real returns. H1 and H2 reserve two of six family slots. No task text, secret answer or assessment for those slots is held here. The evaluator must confirm distinct interfaces, data and fault locations before use. Use isolated product copies. Keep the controller, labels, keys and study files away from workers.

## What would justify another step

- **Before a live comparison**, check the release hold and deployed dev against the exact control. Repeat affected studies on any changed base. Obtain independent assessment and explicit approval of client builds, model versions, effort, tool access, data, allowance, rates and a hard spending limit. Unknown prices stay unknown. The offline work launched zero billable experiments.
- **[24 • Screen](../docs/tasks/queue/p24-screen.md)** would use two ordinary tasks and two queue tasks on each client. Run the two products serially in alternating order. Sixteen attempts at five minutes allow 80 worker-minutes plus up to two controller hours before grading. No retries, extra reviews or automatic routing. Stop for unsafe work, missing meters or budget failure. Count every attempt. Require eight usable pairs, no lost obligation or evidence, and at least one matched success using fewer total tokens for equivalent work with no increase across equivalent pairs. A pass permits consideration of a larger study only.
- **[25 • Confirm](../docs/tasks/queue/p25-confirm.md)** needs a separate power calculation, approval and budget. The initial design is 288 attempts or 24 worker-hours before grading. Use independent families, keep repeated observations together and report each client and mode separately. The [full decision rules](../docs/tasks/SESSION.md#how-an-independent-comparison-would-decide) apply before any claim.
- **Quality comes first.** Both readers must find the decision, reason, main limit and safe action in 60 seconds and proof in 120. Require at least 90% agreement on key facts and no unresolved material dispute. Exclude losses of three percentage points or more in correctness, delivery and reconstruction. Delivery or reconstruction must improve by at least five points with a positive lower bound and no observed loss in the other.
- **Count all costs.** Compare tokens only on equally complete work, including checks, evidence and retrievals. Require comparable meters on at least 80% of jointly delivered pairs and every family. The geometric mean trial-to-dev token ratio must be at most 0.90 with its upper bound below 1. Cost per success across all attempts must not rise. Keep an unknown verdict if missing data could reverse it. No result automatically authorizes deployment.
