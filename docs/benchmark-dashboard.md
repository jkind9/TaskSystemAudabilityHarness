# Candidate versus deployed · 13 December 2026

**Keep the deployed harness.** The candidate caught more defects and sometimes left a clearer record. It delivered less research on both models. Its coordination gains on Claude did not carry over to Codex. The evidence does not justify promoting the extra 775 net lines across 25 JavaScript files outside tests.

**FULL coordination112b stopped at 52 of 76 cases (68.4%).** There are 52 verified receipts, 0 running, 0 unresolved and 24 unattempted. Elapsed time was 9h 19m 54s including setup and pauses. There is no remaining run or forecast. [Case 52](../kept-data/matched-coordination112b/dag_execution-2-1-claude-ordinary-dev.json) reported $0.55244691 against $0.55. The owner retained the stop. The full charge counts. The case earned zero acceptance. Cases 51–52 both passed 37 of 41 checks but this pair is excluded from the 25 valid comparisons.

[Read-only charts](../tools/benchmark-viewer/README.md) · [Case results](benchmarks/coordination112b/dashboard.md) · [Report](benchmarks/coordination112b/report.md) · [Scorecard](benchmarks/coordination112b/scorecard.json) · [Verify locally](benchmark-recovery.md) · [Archived evidence](../kept-data/matched-coordination112b/)

Run `node tools/benchmark-viewer/serve.cjs --read-only --open` in the candidate checkout with the local evidence. **Result** gives the verdict and the pairs to open first. **Charts** gives each workload equal weight. The table below counts individual jobs and checks, so larger tasks have more weight.

## What passed

| Model and work | Valid pairs | Deployed accepted | Candidate accepted | Deployed checks | Candidate checks |
|---|---:|---:|---:|---:|---:|
| Codex · coding | 7 | 4/9 | 4/9 | 217/273 | 222/273 |
| Codex · coordination | 6 | 9/24 | 6/24 | 22/69 | 26/69 |
| Claude · coding | 6 | 4/8 | 5/8 | 220/232 | 221/232 |
| Claude · coordination | 6 | 8/24 | 9/24 | 36/69 | 33/69 |

Coding checks test the output. Coordination checks test actions such as waiting for dependencies and obeying a stop. Acceptance requires usable work. Equal weighting across ten workloads gives Codex 38.3% deployed and 28.7% candidate, and Claude 32.7% deployed and 45.0% candidate.

- **Research.** On Codex, deployed reproduced, committed and cited 5 of 6 requested results. Candidate managed 4. On Claude the figures were 4 and 3. Each model had one research pair.
- **Two sites.** On the second Claude run both builds got the right answer with concurrent workers and a correct reader. Only candidate committed the ready board, winning 3–0. Codex went 3–0 to deployed after a candidate peer failure. In the first Codex pair, [candidate](../kept-data/matched-coordination112b/replication-1-1-codex-queue-candidate.json) lost a dependency after repeating a flag. [Deployed](../kept-data/matched-coordination112b/replication-1-1-codex-queue-dev.tar) corrected a stale board in a later commit and timed out before reader verification.
- **Steering and recovery.** Candidate delivered 2/5 on the second Codex steering run against 0/5 deployed. Neither build completed the takeover exercise. The first steering prompt did not clearly require the summary that the grader expected.
- **Maintenance.** Both builds passed 12/12 checks on both clients. Codex tests caught 13/15 defects on deployed and 14/15 on candidate. Claude candidate caught all 15. Deployed Claude rejected the reference over two underspecified requirements, so its zero credit cannot measure how many faults it would detect.
- **Language and audit.** Two Codex pairs had both reader ratings. Clarity averaged 3.5/5 deployed and 4/5 candidate. Claude had no comparable ratings. Both Claude repair readers gave unresolved citations. The [offline correction for case 5](../kept-data/matched-coordination112b/regrade.json) retains the original grader failure. There is too little evidence for a general writing-quality claim.

## Usage and time

[Independent audit](../tools/audit-matched.cjs) reconciled 89 sessions across 52 archives. The total is **at least 79,980,651 tokens**. There were 33 complete meters, 18 controller cutoffs with receipts and the case 52 spending stop. Subscription quota share is unknown.

| Model and build | Uncached | Cache read | Cache written | Output | Minimum total | Case seconds |
|---|---:|---:|---:|---:|---:|---:|
| Codex deployed | 1,100,938 | 12,724,224 | 0 | 194,429 | 14,019,591 | 4,718 |
| Codex candidate | 942,810 | 7,910,912 | 0 | 162,155 | 9,015,877 | 4,277 |
| Claude deployed | 1,032 | 28,466,064 | 1,446,531 | 338,632 | 30,252,259 | 6,446 |
| Claude candidate | 860 | 25,292,882 | 1,092,367 | 306,815 | 26,692,924 | 6,058 |

Each row includes 13 attempts, including failures. Only two pairs delivered equivalent accepted work with comparable usage.

| Work | Deployed tokens / seconds | Candidate tokens / seconds | What changed |
|---|---:|---:|---|
| Codex migration | 493,906 / 263 | 150,656 / 125 | Both passed 39/39. Candidate used 192 lines against 240, with no duplicates in either. |
| Claude first two-site run | 1,696,669 / 251 | 1,329,189 / 277 | Both delivered 3/3. Candidate used fewer tokens and took 26 seconds longer. |

## Decision and limits

Prioritise preserving dependencies, recovering a failed peer and honouring explicit stops. Keep the fix that commits the updated board with the result in the isolated candidate. Clarify summary and citation checks, and leave room for final usage reporting before a cutoff. Reconsider promotion after a fresh matched comparison.

The 20-hour estimate was a scheduling target. Confidence depends on repeatable results. Several problems ran only once. Controller limits, grader repairs, overlapping local checks and ambiguous prompts constrain interpretation. All 52 cases ran serially, with concurrent roles inside some cases. No live parallel trial ran. The first 52 cases used isolated homes, but explicit memory disabling was not confirmed throughout. No matching stock baseline exists. These results compare only candidate `1ab06c4` with deployed `c423e6b`.

## Historical campaigns

[Original FULL launch coordination112a](benchmarks/coordination112a/dashboard.md) ended at case 3 before Claude started. Its two measured Codex cases used 2,185,109 tokens. The replacement started all 76 cases independently under the original deadline and reduced caps. [Failure receipt](../kept-data/matched-coordination112a/replication-1-1-claude-queue-candidate.json) · [Original runner](../kept-data/coordination112a-runner.zip)

[Revised opening pair](quick-pilot.md) · [Two-site pilot 111](replication111a.md) · [Median 110](median110a.md) · [QUICK 109](quick109a.md) · [Three-way QUICK 108](quick108a.md)
