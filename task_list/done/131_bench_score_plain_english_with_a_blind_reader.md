---
id: "131"
title: Bench: score plain English with a blind reader
usage_receipt: e711bc97083d9b1a68fd498158c8c4d125586d0d3ce56364e52c4c7c3c47a409
status: done
session: 8c586c1e-ffd7-4921-bfd5-ca614ebb4d8a
item: bench-english
files:
  - tools/discern/reader.cjs
  - tools/discern/codex.cjs
  - tools/discern/tests/reader.test.cjs
  - tools/discern/README.md
  - docs/harness-investigation/overnight-2026-12-23/bench-english.md
created: 2026-12-22
---
# Bench: score plain English with a blind reader

## Goal

Measure whether a reader can learn the outcome from a closing report alone. About 2 million tokens.

Adopt if: Readers score at least 30 points higher on true reports than on swapped ones, and two readings of the same report agree at least 80% of the time.

## Plan

1. Write tools/discern/reader.cjs. A fresh Luna sees one closing report, without its set-up's name, and answers: is the analysis usable, what is the main number, what is the main limit. A script grades the first two against answer.json. 2. Also count words, numbers per 100 words, words per sentence and unexplained IDs. 3. Validate: true reports against reports swapped with another task's. 4. Baseline on queue-luna. Write docs/harness-investigation/overnight-2026-12-23/bench-english.md.

## Files

- docs/harness-investigation/overnight-2026-12-23/bench-english.md (+28 -0, 28 lines)
- tools/discern/README.md (+4 -0, 119 lines)
- tools/discern/reader.cjs (+118 -0, 118 lines)
- tools/discern/tests/reader.test.cjs (+35 -0, 35 lines)

## Checked

- `node --test tools/discern/tests/reader.test.cjs -> 5 of 5 pass; reader.cjs queue-luna 2 -> 34% right on true reports, 2% on swapped, readings agree 90% to 100%`
- verdict: adopted (adopt if: Readers score at least 30 points higher on true reports than on swapped ones, and two readings of the same report agree at least 80% of the time.); result docs/harness-investigation/overnight-2026-12-23/bench-english.md sha256 b5bfd4166bea; row in task_list/results.jsonl. Commit docs/harness-investigation/overnight-2026-12-23/bench-english.md with the work: an item that needs this result starts once it is committed
- cost: 2 min from begin to finish; Claude tokens priced as 202,924 input tokens (input ×1: 8; cache write ×1.25: 0, ×2: 13,889; cache read ×0.1: 1,324,826; output ×5: 8,531); 1 session
- tests the diff adds: tools/discern/tests/reader.test.cjs::only questions the result can settle are marked, tools/discern/tests/reader.test.cjs::"not stated", a wrong number and a lost reply earn nothing, tools/discern/tests/reader.test.cjs::the question gives the report but neither the answer nor the set-up, tools/discern/tests/reader.test.cjs::commits, paths and codes are counted as IDs, and links do not add words, tools/discern/tests/reader.test.cjs::the control marks a reading against a different queue
- new duplicate blocks: 0
- complexity share (functions over 10): 0.23 (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 410 words
- repo structure, begin → now: code files 540 → 542; lines 71,543 → 71,696; median length 96; 90th percentile length 255; over 400 lines 27; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,887; internal imports 913 → 917; import cycles 7; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

Six reports per set-up, and the reader is a model. A person should read a sample.
