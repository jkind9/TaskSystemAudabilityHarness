---
id: "248"
title: Rehearse the real study runner starting with factual reports
status: done
session: 01a2c71b-7604-76a0-9648-eec90aa27a35
item: practical-runner
files:
  - docs/harness-investigation/build/practical-runner.md
  - tools/redesign/practice/public-reports.cjs
  - tools/redesign/practice/public-edits.cjs
  - tools/redesign/practice/public-dialogue.cjs
  - tools/redesign/practice/public-runner.test.cjs
created: 2026-12-30
---
# Rehearse the real study runner starting with factual reports

## Goal

Can real output be judged independently before unseen cases are sealed?

Adopt if: A reviewer can reproduce each readiness decision. Require working endpoints and detection of all critical faults for each credited study. Hold an unproved study independently. Only a separate custodian may seal unseen cases.

## Plan

1. Zero benchmark calls. Run node tools/redesign/practice/rehearse.cjs docs/harness-investigation/build/grader-proof.md. Use disposable public cases only. Locate or prepare the smallest real runner and independent checks. Start with free text, missing or contradictory evidence, stale claims, invented passes, limits and wrong next actions. Score preference separately. 2. Exercise dirty-tree edits, nonempty hidden tests, fresh extensions and export launches through holds and restarts. Test two valid alternatives and critical faults per study. 3. Record executable commands, isolation, event capture, frozen schedule, external grader and independent sealing procedure per study. Queue scoped repairs for missing paths. Never reuse rehearsal cases.

## Files

- docs/harness-investigation/build/practical-runner.md (+89 -0, 89 lines)
- tools/redesign/practice/public-dialogue.cjs (+114 -0, 114 lines)
- tools/redesign/practice/public-edits.cjs (+109 -0, 109 lines)
- tools/redesign/practice/public-reports.cjs (+72 -0, 72 lines)
- tools/redesign/practice/public-runner.test.cjs (+203 -0, 203 lines)

## Checked

- `node tools/redesign/practice/rehearse.cjs docs/harness-investigation/build/grader-proof.md -> schedule and receipt hashes matched. node --test tools/redesign/practice/public-runner.test.cjs -> 14 groups passed after repairs. Independent recheck confirmed both corrections.`
- verdict: measured (adopt if: A reviewer can reproduce each readiness decision. Require working endpoints and detection of all critical faults for each credited study. Hold an unproved study independently. Only a separate custodian may seal unseen cases.); result docs/harness-investigation/build/practical-runner.md sha256 6a55b374774a; row in task_list/results.jsonl. Commit docs/harness-investigation/build/practical-runner.md with the work: an item that needs this result starts once it is committed
- cost: 14 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: tools/redesign/practice/public-runner.test.cjs::language sends only prose and neutral questions and withholds credit on unseen wording, tools/redesign/practice/public-runner.test.cjs::language accepts two readings of each log in either order, tools/redesign/practice/public-runner.test.cjs::language holds unknown and future revisions even alongside current evidence, tools/redesign/practice/public-runner.test.cjs::language rejects omissions, contradictions, unsafe actions and unsupported prose on any side, tools/redesign/practice/public-runner.test.cjs::language keeps preference separate and retains order disagreement, tools/redesign/practice/public-runner.test.cjs::coding checks the answer and detects even a restored write, tools/redesign/practice/public-runner.test.cjs::coding rejects no work, dirty file cleanup, new records, misleading output and empty checks, tools/redesign/practice/public-runner.test.cjs::maintenance reruns original and new probes on fresh working trees, and 6 more
- new duplicate blocks: 0
- complexity share (functions over 10): 0 (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 2 in 1409 words: same-opening "it", same-opening "for"
- repo structure, begin → now: code files 323 → 329; lines 48,458 → 49,254; median length 100; 90th percentile length 298 → 299; over 400 lines 24; over 800 lines 4; deepest folder level 5; lines in repeated 6-line blocks 1,233; internal imports 417 → 427; import cycles 1; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)
- also changed, not this task's: 9 files (not judged)

## Left over

Review unfamiliar prose against source evidence. Verify independent worker isolation, action capture, live recovery and billing. A separate custodian must seal fresh cases before any authorised run.
