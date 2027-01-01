---
id: "284"
title: Repair the faults the trials found in the readers and the session labels
status: done
session: 458865af-8c39-43a9-8888-fd00ede82cb0
item: reader-faults
files:
  - tools/discern/readers/trace.cjs
  - tools/discern/readers/proof.cjs
  - tools/discern/readers/log.cjs
  - tools/discern/readers/session.cjs
  - tools/discern/worker.cjs
  - tools/discern/tests/reader-faults.test.cjs
  - docs/harness-investigation/build/reader-faults.md
  - tools/discern/quiz.cjs
  - tools/discern/readers/report.cjs
  - tools/discern/tests/meter.test.cjs
  - task_list/queue/relay-test.md
  - tools/discern/tests/readers-kit.cjs
created: 2027-01-01
---
# Repair the faults the trials found in the readers and the session labels

## Goal

Make the tracing and proof readings fair to every side before they are used again

Adopt if: Each fault has a test that fails before the repair and passes after it. The saved candidate reading 3c6891aa no longer says that proof came before the last edit where the log shows the opposite. Marks of saved sessions do not change.

## Plan

1. Accept an exact quote of under three words when it stands in the named file, such as '# pass 44'. 2. Let the proof script see tests that ran through task.js --run. 3. Give the reader and the script one meaning of 'after the last edit'. 4. Raise the limit of a tracing reading so that 14 pieces fit. 5. Say that the client gave up when it stops with 'Autocompact is thrashing', and charge what was really counted. Evidence: docs/harness-investigation/build/bigger-jobs.md. No model run. Saved campaigns stay untouched.

## Files

- docs/harness-investigation/build/reader-faults.md (+54 -0, 54 lines)
- tools/discern/quiz.cjs (+2 -12, 202 lines)
- tools/discern/readers/log.cjs (+42 -9, 108 lines)
- tools/discern/readers/proof.cjs (+69 -7, 142 lines)
- tools/discern/readers/report.cjs (+2 -2, 130 lines)
- tools/discern/readers/session.cjs (+6 -2, 112 lines)
- tools/discern/readers/trace.cjs (+20 -8, 143 lines)
- tools/discern/tests/meter.test.cjs (+46 -2, 585 lines)
- tools/discern/tests/reader-faults.test.cjs (+126 -0, 126 lines)
- tools/discern/tests/readers-kit.cjs (+1 -1, 244 lines)
- tools/discern/tests/readers.test.cjs (+1 -1, 325 lines)
- tools/discern/worker.cjs (+16 -6, 554 lines)

## Checked

- `node --test tools/discern/tests/reader-faults.test.cjs tools/discern/tests/meter.test.cjs -> exit 0`
- verdict: adopted (adopt if: Each fault has a test that fails before the repair and passes after it. The saved candidate reading 3c6891aa no longer says that proof came before the last edit where the log shows the opposite. Marks of saved sessions do not change.); result task_list/checks/284.json sha256 2acb6dc93725; row in task_list/results.jsonl. Commit task_list/checks/284.json with the work: an item that needs this result starts once it is committed
- cost: 34 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: tools/discern/tests/meter.test.cjs::a client that gives up on a chat that is always full is called that, and pays what it counted with a margin, tools/discern/tests/meter.test.cjs::a client that gives up without a total is charged all it was allowed, and a helper that does so ends nothing, tools/discern/tests/meter.test.cjs::a real refusal is still one, and stops the campaign, whatever the text says, tools/discern/tests/meter.test.cjs::a tracing reading of 14 pieces is not stopped at its work, with the room that two of them lacked, tools/discern/tests/reader-faults.test.cjs::a short quote counts for a run if it is a word with the figures of the answer, in the file it names, tools/discern/tests/reader-faults.test.cjs::words about a run, a note and a refusal are no run, and a failure in a saved output is one, tools/discern/tests/reader-faults.test.cjs::saved counts go to the call that made them, tools/discern/tests/reader-faults.test.cjs::the last edit is the last one to any code file, and any later run that covers the piece counts, and 3 more
- new duplicate blocks: 0
- complexity share (functions over 10): 0.54 (was 0.54)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 1 in 807 words: bold-labels "3 items"
- repo structure, begin → now: code files 440 → 441; lines 52,047 → 52,328; median length 89 → 90; 90th percentile length 237; over 400 lines 18; over 800 lines 1; deepest folder level 7; lines in repeated 6-line blocks 1,008 → 1,022; internal imports 769 → 775; import cycles 1; largest harness/scripts/lib/install-lifecycle.js (1,209 lines); fullest folder harness/task-system/tests (61 code files); most imported harness/task-system/tests/queue-fixture.js (by 42 files)
- repo repetition counts matching lines across the checkout. The duplicate check needs 6 meaningful added lines in one run.

## Left over

One real tracing reading with the new question; whether a session whose client gave up should count against its side; the container check was not run
