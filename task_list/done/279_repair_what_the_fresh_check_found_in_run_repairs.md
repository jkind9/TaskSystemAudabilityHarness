---
id: "279"
title: Repair what the fresh check found in run-repairs
usage_receipt: e3764dee4fdc89ffa1c0edeee8304f10cba6f6991f770e8dfd69e2ede38aab80
status: done
session: 458865af-8c39-43a9-8888-fd00ede82cb0
files:
  - tools/discern/team-score.cjs
  - tools/discern/owner.cjs
  - tools/discern/judge.cjs
  - tools/discern/quiz.cjs
  - tools/discern/team.cjs
  - tools/discern/worker.cjs
  - tools/discern/team-check.cjs
  - tools/discern/README.md
  - tools/discern/jobs/shared.cjs
  - tools/discern/jobs/bakery/hidden/checks.cjs
  - tools/discern/jobs/shop/hidden/checks.cjs
  - tools/discern/readers/proof.cjs
  - tools/discern/readers/english.cjs
  - tools/discern/readers/trace.cjs
  - tools/discern/readers/report.cjs
  - tools/discern/tests/limits.test.cjs
  - tools/discern/tests/quiz.test.cjs
  - tools/discern/tests/readers.test.cjs
  - tools/discern/tests/readers-pairs.test.cjs
  - tools/discern/tests/team-parts.test.cjs
  - tools/discern/tests/handover.test.cjs
  - tools/discern/tests/jobs.test.cjs
  - docs/harness-investigation/build/real-use.md
  - docs/harness-investigation/build/job-projects.md
  - docs/harness-investigation/build/run-repairs.md
  - docs/harness-investigation/build/clarity-measures.md
created: 2026-12-31
---
# Repair what the fresh check found in run-repairs

## Goal

Repair the nine points of the fresh check, each with a test that fails first, and mark the real sessions again

## Plan

1. Save the present code as the before version. 2. Repair marks, live check, proof, not cut, grouping and names. 3. Correct the docs. 4. Full suite, container checks, new marks of scratch copies.

## Files

- docs/harness-investigation/build/clarity-measures.md (+2 -2, 193 lines)
- docs/harness-investigation/build/job-projects.md (+7 -7, 95 lines)
- docs/harness-investigation/build/real-use.md (+6 -0, 234 lines)
- docs/harness-investigation/build/run-repairs.md (+91 -37, 154 lines)
- tools/discern/jobs/bakery/hidden/checks.cjs (+4 -2, 162 lines)
- tools/discern/jobs/shared.cjs (+1 -1, 191 lines)
- tools/discern/jobs/shop/hidden/checks.cjs (+3 -1, 223 lines)
- tools/discern/judge.cjs (+6 -3, 98 lines)
- tools/discern/owner.cjs (+32 -15, 196 lines)
- tools/discern/quiz.cjs (+14 -3, 212 lines)
- tools/discern/readers/proof.cjs (+34 -8, 80 lines)
- tools/discern/readers/trace.cjs (+1 -1, 127 lines)
- tools/discern/team-check.cjs (+2 -0, 107 lines)
- tools/discern/team-score.cjs (+6 -5, 134 lines)
- tools/discern/team.cjs (+3 -1, 245 lines)
- tools/discern/tests/handover.test.cjs (+1 -1, 99 lines)
- tools/discern/tests/limits.test.cjs (+28 -0, 90 lines)
- tools/discern/tests/quiz.test.cjs (+2 -2, 133 lines)
- tools/discern/tests/readers.test.cjs (+9 -0, 325 lines)
- tools/discern/tests/team-parts.test.cjs (+51 -1, 311 lines)
- tools/discern/worker.cjs (+4 -2, 543 lines)

## Checked

- `node --test on every discern test, in three parts -> 404 passed, 0 failed`
- cost: 50 min from begin to finish; Claude tokens priced as 2,462,127 input tokens (input ×1: 66; cache write ×1.25: 577,245, ×2: 0; cache read ×0.1: 15,347,400; output ×5: 41,153); 1 session
- tests the diff adds: tools/discern/tests/limits.test.cjs::a piece is not tried without the days that its unanswered partner decides, tools/discern/tests/limits.test.cjs::a session whose cut was due and did not come is told apart from one that ended before, tools/discern/tests/team-parts.test.cjs::drafts that hang hold up neither the message nor the cut of a newer copy that passes, tools/discern/tests/team-parts.test.cjs::a slow check comes to its end while newer copies go on arriving, as on a busy PC, tools/discern/tests/team-parts.test.cjs::a check that is stopped ends every program it started
- new duplicate blocks: 0
- complexity share (functions over 10): 0.5 (was 0.52)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 1 in 1823 words: same-opening "the"
- repo structure, begin → now: code files 431; lines 50,625 → 50,780; median length 88; 90th percentile length 238; over 400 lines 18; over 800 lines 1; deepest folder level 7; lines in repeated 6-line blocks 1,008; internal imports 729 → 731; import cycles 1; largest harness/scripts/lib/install-lifecycle.js (1,209 lines); fullest folder harness/task-system/tests (61 code files); most imported harness/task-system/tests/queue-fixture.js (by 42 files)

## Left over

A fresh check of this second round. client-check.cjs handover failed once and then passed twice; the cause is in run-repairs.md. Editing run-repairs.md changed the hash that the queue item run-repairs holds. Nothing is committed.
