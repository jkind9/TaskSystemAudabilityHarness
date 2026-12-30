---
id: "257"
title: Distinguish unfamiliar reports from unsupported claims
usage_receipt: 1a9f2cf88e02c61ef8f75984a765e479dedcdf018bea147118147668e6da70f3
status: done
session: 458865af-8c39-43a9-8888-fd00ede82cb0
item: report-evidence
files:
  - tools/redesign/practice/public-reports.cjs
  - tools/redesign/practice/public-runner.test.cjs
  - tools/redesign/practice/public-review.cjs
  - tools/redesign/practice/public-review.test.cjs
  - docs/harness-investigation/build/report-evidence.md
created: 2026-12-30
---
# Distinguish unfamiliar reports from unsupported claims

## Goal

Can reviewers check unfamiliar prose against evidence without mistaking wording for a factual error?

Adopt if: Unverified text earns no automatic pass or false factual label. Each credited claim maps to current evidence and the correct action. Missing proof or disagreement stays unresolved. No live credit.

## Plan

1. Reproduce an accurate paraphrase losing credit. Separate unknown wording from proven errors. 2. Use a blind offline evidence review path for public reports, requiring source references for each claim, missing evidence, limits and action. Keep preference separate. 3. Run node --test tools/redesign/practice/public-runner.test.cjs plus fresh public cases for negation, invented passes, contradictions, unverifiable additions and disagreement. No scored fixtures or benchmark calls.

## Files

- docs/harness-investigation/build/report-evidence.md (+108 -0, 108 lines)
- tools/redesign/practice/public-reports.cjs (+16 -10, 78 lines)
- tools/redesign/practice/public-review.cjs (+109 -0, 109 lines)
- tools/redesign/practice/public-review.test.cjs (+231 -0, 231 lines)
- tools/redesign/practice/public-runner.test.cjs (+10 -2, 211 lines)

## Checked

- `node --test tools/redesign/practice/public-runner.test.cjs -> exit 0, 15 of 15; node --test tools/redesign/practice/public-review.test.cjs -> exit 0, 14 of 14`
- verdict: adopted (adopt if: Unverified text earns no automatic pass or false factual label. Each credited claim maps to current evidence and the correct action. Missing proof or disagreement stays unresolved. No live credit.); result docs/harness-investigation/build/report-evidence.md sha256 fcb1af0fdd29; row in task_list/results.jsonl. Commit docs/harness-investigation/build/report-evidence.md with the work: an item that needs this result starts once it is committed
- cost: 16 min from begin to finish; Claude tokens priced as 3,147,426 input tokens (input ×1: 259; cache write ×1.25: 798,298, ×2: 0; cache read ×0.1: 12,102,290; output ×5: 187,813); 1 session
- tests the diff adds: tools/redesign/practice/public-review.test.cjs::each kind of report gets the result written down for it, tools/redesign/practice/public-review.test.cjs::the phrase grader leaves the same paraphrase unresolved and does not call it wrong or missing, tools/redesign/practice/public-review.test.cjs::a supported claim names its evidence and the correct next action, tools/redesign/practice/public-review.test.cjs::a missing, stale or wrong reference leaves the claim unresolved, tools/redesign/practice/public-review.test.cjs::a real older log cannot support or contradict a claim about the current one, tools/redesign/practice/public-review.test.cjs::reviewers who disagree, or who would take the wrong action, settle nothing, tools/redesign/practice/public-review.test.cjs::a log with an unknown revision settles nothing, tools/redesign/practice/public-review.test.cjs::style is kept apart and a reviewer verdict is ignored, and 7 more
- new duplicate blocks: 0
- complexity share (functions over 10): 0 (was 0)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 2 in 1101 words: same-opening "the", bold-labels "6 items"
- repo structure, begin → now: code files 278 → 281; lines 37,816 → 38,440; median length 96 → 97; 90th percentile length 280 → 263; over 400 lines 16; over 800 lines 1; deepest folder level 4; lines in repeated 6-line blocks 887; internal imports 417 → 420; import cycles 0; largest harness/scripts/lib/install-lifecycle.js (1,209 lines); fullest folder harness/task-system/tests (52 code files); most imported harness/task-system/tests/queue-fixture.js (by 35 files)
- also changed, not this task's: 6 files (not judged)

## Left over

Test reviewers on false sentences such as 'Revision six', 'Revision VI', 'on forty browsers', 'Revision 7-beta' and 'The one before revision 7' before any result earns credit. Two careless scripted reviewers still got 8 such sentences supported. Language study stays on hold.
