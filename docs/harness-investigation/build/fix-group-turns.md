# Ask for a script and its run in one turn · fix-group-turns

**Keep the rule for now. `second-look` decides whether it stays.** The working rules now say:

> Every turn rereads the whole conversation. Send a script and the command that runs it together, and group independent reads and commands, `begin` included.

In the [first look](early-look.md) a helper found 25 turns in nine sessions that could have joined the turn before. They held about 1.4 million of the candidate's 9.7 million tokens. Most were a script written in one turn and run in the next.

| | Before | After |
|---|---:|---:|
| Promised behaviours that held | 13 of 13 | 13 of 13 |
| Text to read, about tokens | 3,288 | 3,318 |

The suite ran 370 tests: 368 passed, 0 failed, 2 skipped.

## Limits

- The count of 25 is the helper's judgement. I did not recount it.
- A rule in the text only asks. Nothing makes a worker follow it.
- Fewer turns could mean less checking. If scores fall in `second-look`, revert this first.

## Evidence

Before `627ac0a` · After `bcadb77e656543e441dcbdd8f1f86c04b2383f29` on `builds/redesign` · Task 216 · No model tokens used

| Command | Exit | Seconds | SHA-256 of its log |
|---|---:|---:|---|
| `node tools/redesign/gate/gate.cjs 627ac0a bcadb77 --repo private/redesign-build` | 0 | 45 | `6929dbc4a6bbcc8e6fd847a7eb8e5fae655acf438a0cf68dc17a150e0b391a00` |
| `node tools/redesign/run-harness-tests.cjs <clean copy of bcadb77>` | 0 | 82 | `601f9313d0fe7785b59a1aea8dcbd93c17248690011b26e2d3ea7230a030cac8` |

Logs are in `private/redesign-logs/fix-group-turns/`.
