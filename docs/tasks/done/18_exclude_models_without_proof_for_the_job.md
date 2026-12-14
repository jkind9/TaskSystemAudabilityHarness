---
id: "18"
title: Exclude models without proof for the job
status: done
session: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
item: p19-eligibility
files:
  - study/eligibility.cjs
  - study/eligibility.test.cjs
  - study/choice.cjs
created: 2026-12-14
---
# Exclude models without proof for the job

## In plain English

An inexpensive model may lack a tool or a proven ability. Check the job requirements before considering price or spare capacity. Show why each excluded choice cannot take the job.

Eligibility matched the expected sets. A cheaper model below the quality threshold never qualified. Stale evidence, access changes and unknown cost all held. Quality scores and expiry times are invented controls. No actual model is ranked.

## Goal

Build a disabled offline eligibility filter using independent evidence for each role.

Adopt if: Every eligible set matches the independent key. Zero unqualified, unapproved or mismatched choices. Every rejection has a reason and no eligible choice means a visible hold.

## Plan

1. Freeze task and role requirements, independent capability results, quality threshold and approved versions. Apply hard constraints for pins, permissions, data, tools, context, time, review and cost limits.
2. Run `node --test study/eligibility.test.cjs`. Compare manual choices to synthetic options with known strengths. Try absent, stale, self-reported, wrong-role and changed-version records plus a cheaper unqualified model.
3. Log each inclusion and exclusion against the answer key. Treat incomparable prices as unknown. Never change provider solely because allowance remains.

Estimate: 35 min offline.

## Files

- study/eligibility.cjs (+28 -0, 28 lines)
- study/eligibility.test.cjs (+37 -0, 37 lines)

## Checked

- `node --test --test-concurrency=2 --test-reporter=spec study/eligibility.test.cjs -> exit 0`
- verdict: adopted (adopt if: Every eligible set matches the independent key. Zero unqualified, unapproved or mismatched choices. Every rejection has a reason and no eligible choice means a visible hold.); result docs/tasks/checks/18.json sha256 c5dcfa2c590f; row in docs/tasks/results.jsonl. Commit docs/tasks/checks/18.json with the work: an item that needs this result starts once it is committed
- cost: 1 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: study/eligibility.test.cjs::a cheaper but unqualified option cannot take a review, study/eligibility.test.cjs::one proof per approved model, version and role, with all launch requirements
- new duplicate blocks: 0
- complexity share (functions over 10): 0.77 (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 186 words
- repo structure, begin → now: code files 432 → 434; lines 57,387 → 57,452; median length 89 → 88; 90th percentile length 271; over 400 lines 25; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,775; internal imports 548 → 550; import cycles 3; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/tests/queue-fixture.js (by 28 files)

## Left over

Quality scores and expiry times are invented controls. No actual model is ranked.
