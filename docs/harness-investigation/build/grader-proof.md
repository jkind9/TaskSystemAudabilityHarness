# Offline grader rehearsal

The public checks passed on invented data. No benchmark model ran. The checks cover practice only. They do not establish live isolation, a working provider route or a spending limit. Keep all launches on hold until the runner and private inputs are verified.

The [request](../../../task_list/queue/grader-proof.md) follows the [schedule](benchmark-plan.md) at candidate `9eb666aa667796b60551d823804724cba41f77f3`. See [evaluation](../../evaluation.md), [workflow](../../workflow.md) and [route requirements](route-plan.md). Windows refused ordinary shell startup. Approved PowerShell ran Node 22.21.0. The lead identified worker `/root/graders` as GPT-6.3 Astra at high effort. Worker usage and cost are unknown.

## Repeat from the repository root

Each command below exited 0. No frozen problem, answer or grade is an input. The [practice tests](../../../tools/redesign/practice/grade.test.cjs) contain public examples. Never use them for scoring a model.

| Command | Observed |
|---|---|
| `node tools/redesign/8-conductor/cases.test.cjs` | 45 of 45 checks over three rounds on `8f8514cba04024704643d5272c89b6af08390425`. The good state passed. Bad and untouched states failed. |
| `node --test tools/redesign/gate/audit.test.cjs` | 3 of 3 tests for citation and freeze checks |
| `node tools/redesign/8-conductor/practice.test.cjs` | 120 fresh layouts in `private/conductor-trial/proof-ACdEqP`. All rejected untouched starts. The prompt and project scan found no hidden assertion or grader path. |
| `node --test tools/redesign/practice/grade.test.cjs` | 9 of 9 groups passed. To repeat language alone use `node --test --test-name-pattern=language tools/redesign/practice/grade.test.cjs`. |
| `node tools/redesign/practice/rehearse.cjs` | 1,646 slots and 1,814 invented jobs. No duplicate ID or unmatched usage. |
| `git diff --exit-code -- tools/redesign/gate/rules.json` | No change |

The [Conductor rehearsal](../../../tools/redesign/8-conductor/practice.test.cjs) uses the trial order and [four commits](trial-versions.md) from `private/conductor-trial/build`. Its H and L labels repeat the same queue work. Neither client launched. Keep the original trial runner separate. Its rehearsal covers the last version only and removes the runs folder.

## What the examples establish

- The [graders](../../../tools/redesign/practice/grade.cjs) compare structured facts with current observations and both reader answers. They reject unsupported claims and missing limits. Field order may vary. Blind preference is separate. No free-text interpretation or human judgement was tested.
- Two implementations pass the process checks at each coding stage. The expected outputs remain in the parent process. The checks detect an empty suite, changed draft bytes and a lost first fix. Run trusted examples only.
- Six snapshots use simulated launches for export and game data. The examples check saved fields, two moves over a crossing, current evidence, protected settings, claims and actions under a hold. They reject overlap, missing scenery and stale output. The audit recomputes the digest and sum from the cited history. Real apps, host event capture, repository replay and independent adjudication remain necessary.
- Handoffs require a returned edit digest, a claim before writing and an independent check of the joined bytes. The [meter](../../../tools/redesign/practice/meter.cjs) matches job IDs and handles, separates cached input and reconciles charges at invented rates. Missing usage, substitutions, quota and an overdrawn reservation stop the example. Three repeats in each direction check simulated shortages. Failures and exclusions still count.

## Count and limits

The [schedule](../../../tools/redesign/practice/schedule.cjs) reserves 542 slots per lead. These include 260 language calls, 90 coding stages, 24 dialogues, 3 handoffs, 36 specialist tests, 81 routing attempts, 24 projects and 24 audits. The 36 follow-ups per client are conditional. Practice adds 22 sessions. Conductor adds 120. The historical comparison adds 128 analysis slots, 16 coding slots and 276 reader calls. For rehearsal I assumed ten calibration votes per reader type before the 256 votes. Reserved tasks have numeric placeholders. This does not freeze a gate schedule.

The [replay](../../../tools/redesign/practice/rehearse.cjs) uses one invented job per slot and one extra helper for each handoff or route. It assumes opposite-provider selection in the selected arm. Non-practical caps are evenly divided for this example only. The gate reader uses a provisional one-minute reservation. The 1,834 million planning ceiling authorises no spend. No billed prices, live quotas, profile separation or complete host inventories were available here. Require a separate custodian to seal unseen inputs and keys outside builder access. Before launch, verify the runner against observed child jobs, provider billing, concurrency and the lower authorised limits.

## Findings from the first review

The first nine groups passed with gaps. Independent reviewer `/root/grade_check` (Astra, high effort) found these errors.

- A capture from before the last edit and a lost help fix at resume both passed. The workflow checked only the first recovery. It now compares each capture with a fresh launch through integration. It checks the help fix at every later turn.
- One shorter valid editor lease failed because the check matched exact times. It now checks the sequence of owners and rejects overlapping intervals.
- Incomplete usage and a Claude error could count as success. Two identical request IDs could reserve capacity. The meter now stops on incomplete or inconsistent receipts and duplicate requests. A failed job with complete billing still counts against the budget.
- The first schedule left 192 report references and 72 maintenance references unresolved. Counts alone missed a changed ID, arm or dependency. The replay now checks the frozen digest and resolves all links before charging jobs.

The repaired nine groups include those regression cases. The changed game and export tests also reject faulty work when its capture is current. The handoff test checks a broken interface with a valid joined digest.

## Findings from the second review

Independent reviewer `/root/grade_fresh` (Sol, high effort) confirmed the first repairs and found three further errors.

- The interrupted state had no draft, claim or handle. The fixture supplied them only on resume. Both frames must now match the same expected record. The joined state follows a recorded release and claim closure. Each frame compares the launch output and all state outside the declared application inputs.
- An empty audit record and a failed replay could reach approval. The practice audit now requires all seven record fields. It compares the observed sum with a separate expected value. A wrong sum or failed replay requires repair even when the citation is current.
- A same-provider handoff could pass cross-routing. Cross-routing now requires H and L. The flexible routing check separately accepts a matching same-provider assignment. A failed joined check denies credit.

The language and audit tests accept distinct wording for the same next action. The scope remains structured answers on invented data. All nine groups passed after these changes.

The lead reports that `/root/grade_fresh` verified the three repairs and repeated the replay. Adopt the checks for offline practice only. The examples fix the order of actions and resource owners. They allow different nonoverlapping lease times. Three deterministic repeats cannot establish behaviour under live scheduling or arbitrary interruptions.

## Reproduction hashes

Run `node tools/redesign/practice/rehearse.cjs docs/harness-investigation/build/grader-proof.md` to compare the regenerated schedule, simulated receipts and source SHA-256 digests with this record.

```json
{"schedule":"c094937523b9b30786beb46538b1cf0089fb7aab60785ee207ecacdfc39355d2","rows":1646,"jobs":1814,"meters":{"H":{"tokens":6930,"cost":16830,"elapsed":6930,"wait":990,"interventions":0,"failed":0},"L":{"tokens":7416,"cost":20600,"elapsed":5768,"wait":824,"interventions":0,"failed":0}},"receipts":"c1627ac3db383829be13d2bcc973ac7ef58316e4bb91a3d1389e3c0a777bd22e","hashes":{"grade.cjs":"90133761d31fe0284ba8e0cd1ef5758ce83c6c8be995774a2efa3cc077e9aa97","grade.test.cjs":"11d282b843673c6df9a6d1bef1a37711a31617c8116a77fcfb6740b9e018a33f","meter.cjs":"01c352cea3a6facab17e44d83004291fcd12a18023cf3d9b32a83a157274b8df","schedule.cjs":"74cab83c51af666774901dd9606185a1c501d03f012607b7d6731055c1615a8b","rehearse.cjs":"66c2c31000e7fb2628e03e8e6d10fc0c7cd71160983f9f539cf8267fa6789a9b","../8-conductor/practice.test.cjs":"6b6d771f5684a8b67075fcdb433233a3b4f121808bcc81fbf29c2b1278bf1ba7","../gate/rules.json":"d40e5d113189ccf863a3fb2db02bca3327d3c826942df9ce3fe3aff7a5eed92c","../../../docs/harness-investigation/build/benchmark-plan.md":"646a2a22609dda6cfa6b5366f150f4346077e12aa0cdc78cf87710131b7fc669"}}
```

`Get-FileHash tools/redesign/8-conductor/cases.test.cjs,tools/redesign/gate/audit.test.cjs,tools/redesign/8-conductor/trial.cjs,tools/redesign/8-conductor/grade.cjs` returned these SHA-256 digests in order.

```
F47792E6EA6518A98F53E42F009FF5A3F5C4D6D84C2DE8B65C1A1B85E8CEE271
86C3C313AD7496A2E252BC068837F3391AEC103C68F09F3C527F11E8032D1BA3
9043D2BB965C9AC29A39E8E0CFA1B2EC20550FA2775B00048E845D29E0AED893
5F65DCE2C5D6C269FE027770E2FB73164A4437D0D28786D634C01AF94C18D30D
```
