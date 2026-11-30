---
id: "85"
title: Five token savings on the pinned Fyld candidate
status: done
session: 8d519d93-c86c-4f8c-b7cb-6f0bcf58e8ec
files:
  - harness/task-system/lean.js
  - harness/task-system/verified-check.js
  - harness/task-system/job-brief.js
  - harness/task-system/finish-commit.js
  - harness/task-system/queue.js
  - harness/task-system/tests/test_variant_savings.js
  - harness/task-system/result-citation.js
  - harness/task-system/tests/test_fresh_queue_session.js
  - harness/task-system/tests/test_queue_routing.js
  - harness/task-system/tests/test_sequential_queue_sessions.js
created: 2026-11-30
---
# Five token savings on the pinned Fyld candidate

## Goal

Release before claim, a job brief at claim and restart, one kept proof per check, finish-side commits of named files, and committed-and-cited research dependencies, each as its own commit with a local behavior test.

## Plan

1. One commit per change with its test. 2. Run the candidate task-system tests after each. 3. Hand each commit hash to the GPT runner.

## Files

- harness/task-system/finish-commit.js (+37 -0, 37 lines)
- harness/task-system/job-brief.js (+40 -0, 40 lines)
- harness/task-system/lean.js (+16 -3, 392 lines)
- harness/task-system/queue.js (+7 -5, 777 lines)
- harness/task-system/result-citation.js (+18 -0, 18 lines)
- harness/task-system/tests/test_fresh_queue_session.js (+1 -1, 83 lines)
- harness/task-system/tests/test_queue_routing.js (+1 -1, 86 lines)
- harness/task-system/tests/test_sequential_queue_sessions.js (+2 -2, 129 lines)
- harness/task-system/tests/test_variant_savings.js (+188 -0, 188 lines)
- harness/task-system/verified-check.js (+37 -5, 146 lines)

## Checked

- `node --test harness/task-system/tests/test_*.js -> 392 pass, 1 fail (invariant probe 10a, also fails on 69f07ff), 2 skipped; node tools/validate.cjs -> pass, 21 checks`
- cost: 82 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_variant_savings.js::a failed check keeps its full output locally and shows the last lines with the path, harness/task-system/tests/test_variant_savings.js::a pass is kept for unchanged inputs and dropped after an edit, harness/task-system/tests/test_variant_savings.js::a passing finish answers in one line with the proof path, harness/task-system/tests/test_variant_savings.js::finish --commit commits the claimed files, the proof and the board files, and nothing else, harness/task-system/tests/test_variant_savings.js::the committed handoff reproduces in a fresh clone, harness/task-system/tests/test_variant_savings.js::a multi-line or empty commit message is refused before the check runs, harness/task-system/tests/test_variant_savings.js::a claim prints the job brief, and next reprints it with the latest owner words after a steer or restart, harness/task-system/tests/test_variant_savings.js::owner controls hold on the task command, and a dependent run needs a committed and cited result, and 1 more
- new duplicate blocks: 0
- complexity share (functions over 10): 0.44 (was 0.48)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 152 words
- repo structure, begin → now: code files 360 → 364; lines 50,881 → 51,211; median length 92; 90th percentile length 282; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,721; internal imports 404 → 412; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

A worker can still re-rank an item over a newer owner steer and finish a run the owner skipped; the next change should refuse both. The branch is not merged into dev; deployment is a separate decision.
