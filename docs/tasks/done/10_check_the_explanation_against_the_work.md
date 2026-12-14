---
id: "10"
title: Check the explanation against the work
status: done
session: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
item: p11-english
files:
  - study/english.test.cjs
  - study/reader-a.md
  - study/reader-b.md
  - harness/task-system/tests/test_plain_english.js
  - harness/task-system/plain-english.js
  - Reports/p11.txt
created: 2026-12-14
---
# Check the explanation against the work

## In plain English

A clear sentence can still hide a failure. Compare the explanation with what actually happened. Check whether a reader can find the limit and decide what to do next.

Both sample handovers disclosed the failed export. The false success control was rejected. Existing explanations survived ordinary and queue handovers. Two independent readers have not timed the samples. No reminder adopted or contact made.

## Goal

Test a short writing reminder on its own while retaining In plain English in both versions.

Adopt if: All truth and preservation controls pass. To keep the reminder, both readers must identify change, reason, limit and safe action in 60 seconds and locate proof in 120 seconds with no lost fact. Pending readers mean unproved benefit.

## Plan

1. Compare reminder on and off. Include a fluent false pass and a correct report of failure. Check the ordinary record, card, claim, correction, brief, resumption, result, final reply and archive independently.
2. Run `node --test study/english.test.cjs harness/task-system/tests/test_plain_english.js`. Check one populated heading directly under each new record title, two to five initial sentences, retained caveats and matching proof.
3. Prepare blinded copies for two readers without chat. Record answers, time and disagreements separately. Do not substitute an automated score for readers or contact anyone as part of this offline test.

Estimate: 30 min offline.

## Files

- Reports/p11.txt (+21 -0, 21 lines)
- study/english.test.cjs (+26 -0, 26 lines)
- study/reader-a.md (+16 -0, 16 lines)
- study/reader-b.md (+14 -0, 14 lines)

## Checked

- `node --test study/english.test.cjs harness/task-system/tests/test_plain_english.js -> all checks passed with stable input hashes. See Reports/p11.txt for named results.`
- verdict: inconclusive (adopt if: All truth and preservation controls pass. To keep the reminder, both readers must identify change, reason, limit and safe action in 60 seconds and locate proof in 120 seconds with no lost fact. Pending readers mean unproved benefit.); result Reports/p11.txt sha256 18ddca260dee; row in docs/tasks/results.jsonl. Commit Reports/p11.txt with the work: an item that needs this result starts once it is committed
- cost: 1 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: study/english.test.cjs::both masked reports disclose the failed export and keep review paused
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 567 words
- repo structure, begin → now: code files 420 → 421; lines 56,927 → 56,953; median length 89; 90th percentile length 275; over 400 lines 25; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,775; internal imports 535 → 536; import cycles 3; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/lean-board.js (by 26 files)

## Left over

Two independent readers have not timed the samples. No reminder adopted or contact made.
