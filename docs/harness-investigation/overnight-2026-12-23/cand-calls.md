# Candidate 2: fewer board commands

**Passed.** Commit `f251027` in the candidate copy. Every command a worker sends re-reads its whole conversation, so fewer commands should cost less. The live check comes in `screen-lean`.

The same queue of three, worked by a script in each build:

| | Fixed dev `167ecf8` | Candidate | Bar |
|---|---:|---:|---:|
| Board commands | 11 | 5 | 7 or fewer |
| Git commands | 6 | 0 | none set |
| Bytes the worker reads back | 6,982 | 3,797 (46% less) | 40% less |
| Bytes the worker types | 1,067 | 623 | none set |

**What changed**

- `queue lane` joins the queue and shows the first item.
- `begin --from` shows the item only if the worker has not just seen it, then one line on how to close it.
- `finish --commit "<message>"` saves the item's listed files, its result and its board records in one commit. It leaves other staged work alone and names changed files the record does not list. If git refuses, it says so and the item stays closed.
- `finish --next` shows the next item. With `--files` it claims it too. It claims nothing during an owner hold or while a proposal waits.
- `finish` prints problems it found. The full figures stay in the record.

**Checked.** Five new tests, and the full suite: 427 tests, 0 failures, 2 skipped as before. The tests caught one fault while I was building this: `finish` read the last commit before making the new one, so the next item looked blocked.

**Older tests changed.** Five assertions checked wording or where a line is printed, and now check the new place. No refusal was removed.

**A race was fixed on the way.** `begin` could fail if it read the board's temporary lock folder as another command deleted it. In 24 repeats of one existing test, split between the two builds, it failed once.
