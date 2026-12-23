# Change 3: fewer steps

**Passed. Adopted.** Claiming the first item now also joins the queue, so the separate join command is gone. No model was used.

The same scripted work in each build:

| | Candidate `fa2be3b` | Next | Rule |
|---|---:|---:|---|
| One item: board commands | 3 | 2 | 2: **met** |
| Queue of three: board commands | 5 | 4 | 4 or fewer: **met** |
| One item: bytes the worker reads back | 1,534 | 1,290 | |
| Queue of three: bytes read back | 3,834 | 3,600 | |
| Session without the owner's word | refused | refused | still refused: **met** |
| Second session claiming a taken item | refused | refused | still refused: **met** |
| Harness tests | | 447 passed, 2 skipped, 0 failed | pass: **met** |

**What changed**

- `begin --from <id> --files <files> --owner-confirmed` joins the queue, claims the item and shows it. `queue lane` still works.
- A `begin` that is refused joins nothing.
- The core rules say that one item needs only `begin` and `finish`, and to skip the queue guide. That adds 278 bytes to the core rules, which every request carries.
- The benchmark tells each build the shortest way it offers to join. Older builds get the same words as before.

**Limits.** This is a script, not a worker. Real workers also read the board page and the guide. The next model run shows whether they stop.

**Checked.** Harness suite, and `node --test tools/discern/tests/*.test.cjs`: 48 passed.
