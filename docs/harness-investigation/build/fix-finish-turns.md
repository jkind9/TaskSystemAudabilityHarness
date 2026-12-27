# End a finished item in fewer turns · fix-finish-turns

**Keep the change.** Closing the last item now takes one command, or two if the work was not committed with it. In the [first look](early-look.md) three of the candidate's nine sessions spent seven extra turns on this. Each such turn cost about 70,000 tokens.

| After `finish` | Before | After |
|---|---|---|
| with `--commit`, last item closed | run `next` to get the end report | the end report is printed at once |
| without `--commit` | a list of board files to commit, then `git status`, `git add`, `git commit` and `next` | one ready command that commits the work and its records, then prints the end report |
| other items remain | unchanged | unchanged |

The queued plan said `finish` would always print the end report. I narrowed that. A report printed before the commit would say "not committed" and be wrong a moment later.

The change also corrects a false line. A saved result file was named as "left out" in the same message that committed it.

| | Before | After |
|---|---:|---:|
| Promised behaviours that held | 13 of 13 | 13 of 13 |
| Text to read, about tokens | 3,283 | 3,288 |
| Code lines, without tests | 18,109 | 18127 |

The suite ran 370 tests: 368 passed, 0 failed, 2 skipped. The first full run failed one test. That test pinned the old sentence and I had missed it. I updated the test, rebuilt the commit and ran everything again.

This matched the prediction on the board for the text. Whether sessions really use fewer turns is for `second-look` to show.

Limit: the printed command commits everything it names. Work already staged for something else would go in with it.

## Evidence

Before `c9ce861` · After `627ac0a06a11aecc8e87755d7a9e4c286a1265be` on `builds/redesign` · Task 214 · No model tokens used

| Command | Exit | Seconds | SHA-256 of its log |
|---|---:|---:|---|
| `node tools/redesign/gate/gate.cjs c9ce861 627ac0a --repo private/redesign-build` | 0 | 33 | `22a18cdb4c789f9789ea4eb269b5b5cad2a7a96115d1862972f6c78361645c61` |
| `node tools/redesign/run-harness-tests.cjs <clean copy of 627ac0a>` | 0 | 134 | `12b0d293c203982d003c8609b2cb4fc0c610cd458c800a799af8688d7409c5d5` |
| the same on the first version, `8bf2dfe` | 1 | 86 | `925340fac05c0ba2d4968c894e145184387cfaa0217b5b642cf55b6db50be94e` |

Logs are in `private/redesign-logs/fix-finish-turns/`.
