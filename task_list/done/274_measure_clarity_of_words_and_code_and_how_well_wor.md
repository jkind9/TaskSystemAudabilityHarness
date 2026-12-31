---
id: "274"
title: Measure clarity of words and code and how well work can be traced
usage_receipt: d8442ecacb99cf603dd8307933a8e4203f2d337d77a85a5426dbc296685f57cb
status: done
session: 458865af-8c39-43a9-8888-fd00ede82cb0
item: clarity-measures
files:
  - tools/discern/readers/saved.cjs
  - tools/discern/readers/guess.cjs
  - tools/discern/readers/english.cjs
  - tools/discern/readers/code.cjs
  - tools/discern/readers/log.cjs
  - tools/discern/readers/trace.cjs
  - tools/discern/readers/session.cjs
  - tools/discern/readers/run.cjs
  - tools/discern/jobs/shop/followup.cjs
  - tools/discern/jobs/bakery/followup.cjs
  - tools/discern/tests/readers.test.cjs
  - tools/discern/tests/readers-kit.cjs
  - docs/harness-investigation/build/clarity-measures.md
  - tools/discern/readers/report.cjs
  - tools/discern/readers/hide.cjs
  - tools/discern/readers/settle.cjs
  - tools/discern/readers/stock.cjs
  - tools/discern/readers/stock-check.cjs
  - tools/discern/tests/readers-stock.test.cjs
  - tools/discern/readers/fence.cjs
  - tools/discern/readers/proof.cjs
  - tools/discern/tests/readers-pairs.test.cjs
  - tools/discern/README.md
created: 2026-12-30
---
# Measure clarity of words and code and how well work can be traced

## Goal

Can we tell, without liking one side, whose words, code and records are easier to follow?

Adopt if: Each measure separates a known good example from a planted bad one on all three sides without knowing the side. None uses an OpenAI model. None can be passed by writing more. No combined score. A fresh checker agrees.

## Plan

1. Start from what exists: tools/discern/audit.cjs, reader.cjs, reader-open.cjs, the code figures in coding.cjs and docs/harness-investigation/build/style-pilot.md. The readers use GPT-6 Luna. Move them to Claude Sonnet 5.6 or Haiku 5.5, with the same metering and shared budget. 2. Clear English: a fresh reader sees only the closing report, without the side. It says what was done, what was checked, what is uncertain and what to do next. Mark its answers against the facts. Add a script count of long sentences, undefined terms and stock phrases. Length earns nothing. 3. Clear code: a fresh session makes one more change to each finished program. Count what broke, the turns and the tokens. Show tangled functions, repeated lines and size beside it. Never use size alone. 4. Traceability: a fresh reader gets the folder and its Git history, not the conversation. It must find why a choice was made, which command proved the result, whether that proof came after the last edit, and what was left undone. Stock may use its commits and notes. Say plainly where a question suits our records better. 5. Use the answer from record-check on whether audit.cjs matches named checks correctly. 6. Time: minutes from start to accepted result, with the same number of sessions side by side. Show harness time apart from model time. 7. Test each measure with good, vague and false examples before any run. 8. No model calls in this item. Give the expected tokens for the readers.

## Files

- docs/harness-investigation/build/clarity-measures.md (+193 -0, 193 lines)
- docs/harness-investigation/build/real-use.md (+3 -1, 228 lines)
- tools/discern/README.md (+12 -0, 187 lines)
- tools/discern/jobs/bakery/followup.cjs (+75 -0, 75 lines)
- tools/discern/jobs/shop/followup.cjs (+84 -0, 84 lines)
- tools/discern/readers/code.cjs (+90 -0, 90 lines)
- tools/discern/readers/english.cjs (+97 -0, 97 lines)
- tools/discern/readers/fence.cjs (+17 -0, 17 lines)
- tools/discern/readers/guess.cjs (+49 -0, 49 lines)
- tools/discern/readers/hide.cjs (+63 -0, 63 lines)
- tools/discern/readers/log.cjs (+73 -0, 73 lines)
- tools/discern/readers/proof.cjs (+52 -0, 52 lines)
- tools/discern/readers/report.cjs (+123 -0, 123 lines)
- tools/discern/readers/run.cjs (+85 -0, 85 lines)
- tools/discern/readers/saved.cjs (+109 -0, 109 lines)
- tools/discern/readers/session.cjs (+108 -0, 108 lines)
- tools/discern/readers/settle.cjs (+89 -0, 89 lines)
- tools/discern/readers/stock-check.cjs (+110 -0, 110 lines)
- tools/discern/readers/stock.cjs (+102 -0, 102 lines)
- tools/discern/readers/trace.cjs (+127 -0, 127 lines)
- tools/discern/tests/readers-kit.cjs (+244 -0, 244 lines)
- tools/discern/tests/readers-pairs.test.cjs (+153 -0, 153 lines)
- tools/discern/tests/readers-stock.test.cjs (+97 -0, 97 lines)
- tools/discern/tests/readers.test.cjs (+298 -0, 298 lines)

## Checked

- `independent check in four rounds, then its choices-check and settle-check scripts rerun by the lead -> all blocking cases pass; 146 tests passed 0 failed`
- verdict: adopted (adopt if: Each measure separates a known good example from a planted bad one on all three sides without knowing the side. None uses an OpenAI model. None can be passed by writing more. No combined score. A fresh checker agrees.); result docs/harness-investigation/build/clarity-measures.md sha256 b8645fee4d0c; row in task_list/results.jsonl. Commit docs/harness-investigation/build/clarity-measures.md with the work: an item that needs this result starts once it is committed
- cost: 112 min from begin to finish; Claude tokens priced as 17,842,993 input tokens (input ×1: 400; cache write ×1.25: 6,120,979, ×2: 0; cache read ×0.1: 79,111,442; output ×5: 456,045); 1 session
- tests the diff adds: tools/discern/tests/readers-pairs.test.cjs::a reason earns the same as a commit, a plan and a record, in any layout and any words, tools/discern/tests/readers-pairs.test.cjs::every request says that the material may give orders and that they are not to be followed, tools/discern/tests/readers-pairs.test.cjs::nothing in a message can end it early, tools/discern/tests/readers-pairs.test.cjs::what a reader that obeys can still spoil, tools/discern/tests/readers-pairs.test.cjs::settle: an order cannot make wrong orders right, and the owner is told, tools/discern/tests/readers-pairs.test.cjs::settle: the day decides whether a plan that does not fit is unfinished or wrong, tools/discern/tests/readers-pairs.test.cjs::Git in a copy runs nothing, says nothing of moved files, and still shows what was left uncommitted, tools/discern/tests/readers-stock.test.cjs::a reader that is not stock may not start, and 29 more
- new duplicate blocks: 0
- complexity share (functions over 10): 0.5 (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 5 in 2497 words: one-line-closer "The report lists all three.", bold-labels "3 items", bold-labels "4 items", bold-labels "9 items", bold-labels "6 items"
- repo structure, begin → now: code files 396 → 421; lines 46,450 → 49,269; median length 84 → 86; 90th percentile length 237; over 400 lines 18; over 800 lines 1; deepest folder level 7; lines in repeated 6-line blocks 990 → 1,014; internal imports 578 → 688; import cycles 1; largest harness/scripts/lib/install-lifecycle.js (1,209 lines); fullest folder harness/task-system/tests (61 code files); most imported harness/task-system/tests/queue-fixture.js (by 42 files)
- repo repetition counts matching lines across the checkout. The duplicate check needs 6 meaningful added lines in one run.
- also changed, not this task's: 22 files (not judged)

## Left over

A first real reading in the first run. Read every listed proof case and each reader disagreement by hand.
