---
id: "128"
title: Test the DISCERN benchmark on Superpowers, plain Codex and our build with queued tasks
usage_receipt: 0c39acb4150cadf1c9910dcd6b01d3460eb873bb407526f306210ce1dd5e844a
status: done
session: 8c586c1e-ffd7-4921-bfd5-ca614ebb4d8a
files:
  - tools/discern/queue.cjs
  - tools/discern/superpowers.cjs
  - tools/discern/run.cjs
  - tools/discern/worker.cjs
  - tools/discern/codex.cjs
  - tools/discern/plan.cjs
  - tools/discern/grade.py
  - tools/discern/tasks.json
  - tools/discern/README.md
  - tools/discern/tests/discern.test.cjs
  - tools/discern/tests/queue.test.cjs
  - docs/harness-investigation/review-2026-12-21.md
  - docs/benchmark-plan.md
  - docs/harness-investigation/README.md
created: 2026-12-22
---
# Test the DISCERN benchmark on Superpowers, plain Codex and our build with queued tasks

## Goal

Find out whether DISCERN can tell known different set-ups apart, using Superpowers and plain Codex beside our build, before choosing candidate changes.

## Plan

1. Fix adequacy criteria in tasks.json before any run. 2. Add a queue mode: three published tasks in one session, in order. 3. Add Superpowers and a low-effort control as set-ups. 4. Check without a model, then run Luna. 5. Record the result and what it means for the candidate.

## Files

- docs/benchmark-plan.md (+1 -1, 212 lines)
- docs/harness-investigation/README.md (+1 -1, 55 lines)
- docs/harness-investigation/review-2026-12-21.md (+33 -3, 302 lines)
- tools/discern/README.md (+19 -5, 107 lines)
- tools/discern/codex.cjs (+4 -4, 114 lines)
- tools/discern/grade.py (+4 -1, 146 lines)
- tools/discern/plan.cjs (+3 -2, 105 lines)
- tools/discern/queue.cjs (+75 -0, 75 lines)
- tools/discern/run.cjs (+55 -24, 167 lines)
- tools/discern/superpowers.cjs (+93 -0, 93 lines)
- tools/discern/tasks.json (+11 -1, 25 lines)
- tools/discern/tests/queue.test.cjs (+100 -0, 100 lines)
- tools/discern/worker.cjs (+107 -42, 331 lines)

## Checked

- `node --test tools/discern/tests/*.test.cjs -> 23 of 23 pass; run.cjs check on claude and codex -> 32 of 32 tasks load; queue-luna -> 54 of 54 items usable, full marks plain 8, Superpowers 5, 167ecf8 4 of 18; control-low-effort -> mean score 1.48 against 2.00, chance 1%`
- cost: 44 min from begin to finish; Claude tokens priced as 837,602 input tokens (input ×1: 48; cache write ×1.25: 0, ×2: 88,063; cache read ×0.1: 4,658,533; output ×5: 39,115); 1 session
- tests the diff adds: tools/discern/tests/queue.test.cjs::the queues hold exactly the nine quick tasks, tools/discern/tests/queue.test.cjs::three set-ups each go first once, tools/discern/tests/queue.test.cjs::a set-up name may carry an effort level, tools/discern/tests/queue.test.cjs::every set-up is given the same steps, and no prompt hints at faults, tools/discern/tests/queue.test.cjs::an item counts as closed only on its own record, tools/discern/tests/queue.test.cjs::a benchmark with no room, or a set-up whose workflow is never opened, fails the checks, tools/discern/tests/queue.test.cjs::the stand-in helpers give what the Superpowers scripts give
- new duplicate blocks: 0
- complexity share (functions over 10): 0.28 (was 0.31)
- dead code on added lines: not checked (vulture not installed; knip not installed)
- prose patterns: 0 in 1029 words
- repo structure, begin → now: code files 535 → 538; lines 70,944 → 71,312; median length 96; 90th percentile length 263; over 400 lines 27; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,874 → 3,881; internal imports 907 → 912; import cycles 7; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)
- repo repetition counts matching lines across the checkout. The duplicate check needs 6 meaningful added lines in one run.

## Left over

Owner to choose what the candidate changes. Queue mode has not had a live Haiku run. Long queues, changing plans and record quality are untested. Disputed grades need a person. Nothing is installed or committed.
