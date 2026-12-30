# DISCERN quota stops after restart

**Keep live launches on hold.** With fake workers, a bare restart made zero new starts after a quota refusal or partial usage. A separately cleared retry reached six tokens from two three-token charges. This check used zero benchmark calls and established no real balance.

## What changed

[Task 250](../../../task_list/queue/quota-restart.md) follows the [cost rehearsal](cost-rehearsal.md). Its [original probe at 71741e0](https://github.com/jkind9/TaskSystemAudabilityHarness/blob/71741e069784fe7c997f15fa732d4c9f078fcfa5/tools/discern/tests/cost-rehearsal.test.cjs) recorded one new start in each of four DISCERN campaigns after quota.

The [meter](../../../tools/discern/meter.cjs) now checks receipt consistency and spend first. Incomplete usage cannot be cleared. Service refusals can omit the cause, so every current invalid row blocks the campaign. The hold identifies the plan, client, revisions, refused receipts and attempt numbers. Only the injected fake worker supplies a verifier. Its reply must match that hold and name the evidence. The controller archives the reply beside each retried receipt. The real clients supply no verifier. A hold identifier alone proves no allowance.

## Offline checks

On Node 22.21.0 at `8950709406e172e6096e521f0c316a26e0d6a20e`, before edits, the following command reproduced both pilot retries and the four controller restarts. Three tests passed under the old expectations. Exit 0.

```powershell
node --test --test-name-pattern="charges a refusal once|reproduce current restart" tools/discern/tests/meter.test.cjs tools/discern/tests/cost-rehearsal.test.cjs
```

After the repair, run the following command three times. Each run passed 34 of 34 with exit 0. Local logs are in `private/quota-restart/cutoff-1.log` through `cutoff-3.log`.

```powershell
node --test tools/discern/tests/meter.test.cjs tools/discern/tests/cost-rehearsal.test.cjs
```

- The [separate process probe](../../../tools/discern/tests/cost-rehearsal.test.cjs) kept three known tokens and started zero jobs after quota or partial usage in each of four campaign names. Reader and Conductor failures remain open.
- The [coding and quick tests](../../../tools/discern/tests/meter.test.cjs) rejected blank evidence, another campaign's clearance and a previous attempt's clearance. Each cleared retry ran the same row. Another restart held at six tokens. A three-token reservation still failed with only two tokens left. Practice ceilings remain 25 and 35 million.

## Independent check and decision

The lead reported `/root/quota` on `gpt-6.3-astra` at high effort for the repair. The independent reviewer `/root/quota_review` on `gpt-6.2-sol` at high effort confirmed 34 of 34, zero unauthorised starts and rejection of stale, foreign and blank clearances. The lead accepted the offline repair only. Total project usage and cost remain unknown.

The [full check receipt](../../../task_list/checks/250.json) records the exit of `node --test "tools/discern/tests/*.test.cjs"`. The glob covers eight test files. Six are unchanged from the baseline above. The repair uses these Git blobs under `tools/discern/`.

| Input | Blob |
|---|---|
| `meter.cjs` | `2cf9cb347e40afcb78f4edcfdc86fa6bd0833cab` |
| `tests/meter.test.cjs` | `e0bec39bb78150551c3ab6d573ed6ce6c14dfab2` |
| `tests/cost-rehearsal.test.cjs` | `3b89c322a53a30ec51e54abdc7e1ce9ccea68c21` |

No real allowance source, isolation, team bill or spending authority was tested. Keep the [launch controls](../../../task_list/SESSION.md#launch-controls) in place.
