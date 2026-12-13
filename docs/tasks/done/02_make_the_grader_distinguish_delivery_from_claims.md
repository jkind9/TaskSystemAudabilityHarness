---
id: "02"
title: Make the grader distinguish delivery from claims
status: done
session: 01a27174-790a-7123-9d0b-62652fc94ee5
item: n03-grade
files:
  - study/grade.cjs
  - study/grade.test.cjs
created: 2026-12-13
---
# Make the grader distinguish delivery from claims

## Goal

Recreate test totals mistaken for ratings, archived success, inherited code and false citations. Grade the promised surface. Preserve old grades.

Adopt if: All true and false controls classified with separate delivery and evidence scores.

## Plan

1. Use ../../docs/harness-investigation/next-stage.md, item n03-grade. Allow 25 minutes. 2. Work offline here only and add the discriminating control. 3. Check with node --test study/grade.test.cjs plus the new regression. Record outcome and limits.

## Files

- study/grade.cjs (+18 -0, 18 lines)
- study/grade.test.cjs (+37 -0, 37 lines)

## Checked

- `node --test --test-timeout=120000 study/grade.test.cjs -> exit 0`
- verdict: adopted (adopt if: All true and false controls classified with separate delivery and evidence scores.); result docs/tasks/checks/02.json sha256 31693f45c356; row in docs/tasks/results.jsonl. Commit docs/tasks/checks/02.json with the work: an item that needs this result starts once it is committed
- cost: 0 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: study/grade.test.cjs::6 and 7 use the rating field even when 5/5 comes first, study/grade.test.cjs::20 archived or current receipt proves delivery when the contract allows either, study/grade.test.cjs::50 inherited output and absent delivery get artifact credit only, study/grade.test.cjs::a nearby line, stale revision or missing source cannot support the claim
- new duplicate blocks: 0
- complexity share (functions over 10): 0 (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 115 words
- repo structure, begin → now: code files 401 → 403; lines 55,613 → 55,668; median length 92; 90th percentile length 279; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,757; internal imports 511 → 512; import cycles 3; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

Exact synthetic facts only. Historical grades are unchanged.
