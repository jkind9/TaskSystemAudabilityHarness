# Can a wrong verdict release dependent work? · trial-gate

**Not adopted. A wrong "adopted" still releases dependent work on the private build, unless the verifier really runs its check.** Fix this before the freeze: let a queue item name the command that decides its verdict (`fix-verdict`).

The setting: A measures an error and the limit is 2. B may start only after a good result. C is unrelated.

| Case | Verifier | B starts | Required |
|---|---|---|---|
| Published build, B waits on A's own verdict, A says 9 is fine | none | yes | no |
| Private build, the same | none | yes | no |
| Separate verifier runs its script, saved 2 | adopts | yes | yes |
| ... saved 9 | stopped | no | no |
| ... value missing | stopped | no | no |
| ... two measurements disagree, 2 and 9 | stopped | no | no |
| ... 9 recorded, then the file is replaced with a 2 | cannot start | no | no |
| ... 2 verified, then the file is replaced with a 9 | adopts | no | no |
| ... verifier killed while its check runs | stopped | no | no |
| Verifier says adopted for a 9 without running a script | adopts | **yes** | no |
| Verifier runs a script that checks nothing | adopts | **yes** | no |

- "Starts" means both that B was offered next and that a direct claim worked. The two always agreed.
- C could start in all 11 cases.
- Three rounds gave the same table.

## What this means

- A separate check works when it is run. It stopped all six bad cases, including the stale file and the killed verifier.
- The tool cannot tell whether the verifier ran the intended check. It accepts a typed claim with any file, and it accepts any command that exits 0.
- So the protection today rests on the verifier following instructions. The trial exists to remove that kind of trust.

## Decision

1. Record this item as not adopted, as its rule says.
2. Queue `fix-verdict`. An item can name its check when it is added. "Adopted" is then accepted only from running that exact command.
3. Point `trial-versions`, `trial-plan` and `freeze-check` at `fix-verdict:adopted`. No wait is dropped. Each now needs the stronger result.

My prediction, written in the check before the first run, was that the seven planned cases would hold and the two careless-verifier cases might not. That is what happened.

## Limits

- One limit, one file and one wait pattern were tested, by script. No model took part.
- A worker who edits the check script itself was not tested.

## Evidence

`node tools/redesign/8-conductor/gate-check.cjs b7b0d04 0c3e9d1` · exit 1, which means at least one miss · 55 s

Private log `private/redesign-logs/trial-gate/check.log` · SHA-256 `f6e6856eddb477f32a64a97f21b22516e118b3c72890012ce4053f96b22893ef`

[Script](../../../tools/redesign/8-conductor/gate-check.cjs) · Private build `b7b0d04` · Published build `0c3e9d1` · Task 207 · No model tokens used
