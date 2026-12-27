# The four versions for the helper trial · trial-versions

**Ready.** Each version adds one short section to the working rules of the one before it. Nothing else differs.

| Version | Adds | Commit | Working rules, about tokens | Suite |
|---|---|---|---:|---|
| 1 | nothing | `2f06f5c` | 1,009 | 369 of 371 |
| 2 | [leading the work](../../../tools/redesign/8-conductor/versions/2-lead.md) | `4a0b688` | 1,145 | 369 of 371 |
| 3 | [using helpers](../../../tools/redesign/8-conductor/versions/3-helpers.md) | `29b3998` | 1,264 | 369 of 371 |
| 4 | [accepting and recovering](../../../tools/redesign/8-conductor/versions/4-acceptance.md) | `f754298` | 1,408 | 369 of 371 |

No suite had a failure. The two skipped tests need the old release history. Each addition costs 119 to 144 tokens, inside the 100 to 200 I predicted.

[versions.cjs](../../../tools/redesign/8-conductor/versions.cjs) builds them. It stops if anything but the named section differs between neighbours. Names and dates are fixed, so the same base gives the same four commits on any PC. I built them twice and got identical commits.

In a throwaway home, Claude Code and Codex each loaded every version's text and took one item from claim to finish. That is 8 of 8 checks, without a model.

## Limits

- The base is `2f06f5c`, not `b7b0d04` as the item says. The build gained six fixes since that was written. **If the frozen commit is a different one, run `make` again with it before the trial.**
- The text only asks for a behaviour. Whether models follow it is what the trial measures.

## Evidence

`node tools/redesign/8-conductor/versions.cjs make 2f06f5c` and `... check` · exit 0 · Task 221 · no model tokens

Suite logs in `private/redesign-logs/trial-versions/` · `4f1e6eca79a0f7bead40c03d3f73f33ae7a722daccf974f2af913fd7539ca6cc` · `17221b4cf9e563c3ebdaaf4c9ac304ab5bb861030cd645a5066ac5fa9d745dcc` · `ee110f1f1bbbe288f952631d5124e7ec21e081e2cd33f6ff51be4f2681b97c0f`
