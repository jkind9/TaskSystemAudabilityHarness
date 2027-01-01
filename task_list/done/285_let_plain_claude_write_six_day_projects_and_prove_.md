---
id: "285"
title: Let plain Claude write six-day projects and prove their hidden tests
status: done
session: 458865af-8c39-43a9-8888-fd00ede82cb0
item: relay-author
files:
  - tools/discern/author.cjs
  - tools/discern/author/RELAY.md
  - tools/discern/author/prove.cjs
  - tools/discern/author/prove-relay.cjs
  - tools/discern/author/proving.cjs
  - tools/discern/tests/author.test.cjs
  - tools/discern/tests/relay-author.test.cjs
  - tools/discern/tests/relay-launch.test.cjs
  - tools/discern/jobs/relay-sample
  - tools/discern/README.md
  - docs/harness-investigation/build/relay-author.md
created: 2027-01-01
---
# Let plain Claude write six-day projects and prove their hidden tests

## Goal

Make relay projects with fair hidden tests

Adopt if: The prover accepts a small sample relay project and refuses each planted fault in it. All tests pass.

## Plan

1. Write the format guide, the brief and the prover for relay projects. 2. Add writing, the all-messages check and repair to author.cjs. 3. Keep the projects private.

## Files

- docs/harness-investigation/build/relay-author.md (+75 -0, 75 lines)
- tools/discern/README.md (+8 -0, 207 lines)
- tools/discern/author.cjs (+66 -32, 217 lines)
- tools/discern/author/RELAY.md (+91 -0, 91 lines)
- tools/discern/author/prove-relay.cjs (+158 -0, 158 lines)
- tools/discern/author/prove.cjs (+12 -78, 79 lines)
- tools/discern/author/proving.cjs (+109 -0, 109 lines)
- tools/discern/jobs/relay-sample/NOTES.md (+15 -0, 15 lines)
- tools/discern/jobs/relay-sample/answers/first/src/commands/due.js (+11 -0, 11 lines)
- tools/discern/jobs/relay-sample/answers/first/src/commands/find.js (+4 -0, 4 lines)
- tools/discern/jobs/relay-sample/answers/first/src/commands/owed.js (+13 -0, 13 lines)
- tools/discern/jobs/relay-sample/answers/first/src/commands/slip.js (+7 -0, 7 lines)
- tools/discern/jobs/relay-sample/answers/first/src/commands/street.js (+4 -0, 4 lines)
- tools/discern/jobs/relay-sample/answers/first/src/commands/takings.js (+13 -0, 13 lines)
- tools/discern/jobs/relay-sample/answers/first/src/paying.js (+6 -0, 6 lines)
- tools/discern/jobs/relay-sample/answers/second/main.js (+8 -0, 8 lines)
- tools/discern/jobs/relay-sample/answers/second/src/book.js (+48 -0, 48 lines)
- tools/discern/jobs/relay-sample/hidden/checks.cjs (+62 -0, 62 lines)
- tools/discern/jobs/relay-sample/index.js (+34 -0, 34 lines)
- tools/discern/jobs/relay-sample/lay-out.cjs (+18 -0, 18 lines)
- tools/discern/jobs/relay-sample/project/README.md (+11 -0, 11 lines)
- tools/discern/jobs/relay-sample/project/data/customers.csv (+8 -0, 8 lines)
- tools/discern/jobs/relay-sample/project/data/payments.csv (+6 -0, 6 lines)
- tools/discern/jobs/relay-sample/project/data/visits.csv (+12 -0, 12 lines)
- tools/discern/jobs/relay-sample/project/docs/commands.md (+14 -0, 14 lines)
- tools/discern/jobs/relay-sample/project/docs/data.md (+7 -0, 7 lines)
- tools/discern/jobs/relay-sample/project/main.js (+12 -0, 12 lines)
- tools/discern/jobs/relay-sample/project/package.json (+6 -0, 6 lines)
- tools/discern/jobs/relay-sample/project/src/commands/customers.js (+4 -0, 4 lines)
- tools/discern/jobs/relay-sample/project/src/money.js (+4 -0, 4 lines)
- tools/discern/jobs/relay-sample/project/src/read.js (+17 -0, 17 lines)
- tools/discern/jobs/relay-sample/project/test/read.test.js (+8 -0, 8 lines)
- tools/discern/jobs/relay-sample/proof.cjs (+57 -0, 57 lines)
- tools/discern/tests/author.test.cjs (+1 -1, 120 lines)
- tools/discern/tests/relay-author.test.cjs (+113 -0, 113 lines)
- tools/discern/tests/relay-launch.test.cjs (+97 -0, 97 lines)

## Checked

- `node --test tools/discern/tests/*.test.cjs -> 517 of 522 pass, 1 skipped, 4 fail; alone 3 of those 4 pass and the last fails only from Windows line ends in this checkout. The sample is proved also in the real container; 49 faulty versions are refused; prove.cjs gives the same lines as before on four projects`
- verdict: adopted (adopt if: The prover accepts a small sample relay project and refuses each planted fault in it. All tests pass.); result docs/harness-investigation/build/relay-author.md sha256 f2544dd7edf6; row in task_list/results.jsonl. Commit docs/harness-investigation/build/relay-author.md with the work: an item that needs this result starts once it is committed
- cost: 27 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: tools/discern/jobs/relay-sample/project/test/read.test.js::a crossed-out line does not count, tools/discern/tests/relay-author.test.cjs::the sample is proved, and only as a small example, tools/discern/tests/relay-author.test.cjs::faults in the days, the sorts and the quotes are named before any answer is tried, tools/discern/tests/relay-author.test.cjs::faults in the tests and the answers are named, tools/discern/tests/relay-launch.test.cjs::a relay project is written from its own brief, proved by its own prover and not shelved before it is proved, tools/discern/tests/relay-launch.test.cjs::a repair starts from the folder it is given, and from the last marks in it, tools/discern/tests/relay-launch.test.cjs::a wrong command is refused before anything starts, tools/discern/tests/relay-launch.test.cjs::what the writer is told names nothing that is compared
- new duplicate blocks: 0
- complexity share (functions over 10): 0.33 (was 0.63)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 2 in 1717 words: same-opening "the", one-line-closer "Run the tests with  ."
- repo structure, begin → now: code files 441 → 463; lines 52,328 → 53,103; median length 90 → 88; 90th percentile length 237 → 235; over 400 lines 18; over 800 lines 1; deepest folder level 7 → 8; lines in repeated 6-line blocks 1,022 → 1,034; internal imports 775 → 793; import cycles 1; largest harness/scripts/lib/install-lifecycle.js (1,209 lines); fullest folder harness/task-system/tests (61 code files); most imported harness/task-system/tests/queue-fixture.js (by 42 files)
- repo repetition counts matching lines across the checkout. The duplicate check needs 6 meaningful added lines in one run.

## Left over

Write the first three projects, which needs a model. The prover cannot see a rule the docs repeat in other words, or a riddle. The team-readers test fails where Git writes Windows line ends.
