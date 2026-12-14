---
id: "02"
title: Restore In plain English on tasks and queue items
status: done
session: 01a273d4-21e6-7312-8801-9d140959a32e
item: r03-english
files:
  - harness/core/task-template.md
  - harness/core/AGENTS.md
  - harness/skills/experiment-queue/SKILL.md
  - harness/task-system/lean.js
  - harness/task-system/queue.js
  - harness/task-system/queue-routing.js
  - harness/task-system/plain-english.js
  - harness/task-system/tests/test_lean_flow.js
  - harness/task-system/tests/test_queue_flow.js
  - harness/task-system/tests/test_board_context.js
  - harness/task-system/tests/test_plain_english.js
created: 2026-12-14
---
# Restore In plain English on tasks and queue items

## Goal

Put a useful explanation first on every new task and queue card.

Adopt if: Exactly one populated In plain English heading follows the title on both kinds of record. A reader can find the purpose, plan, evidence and caveat without chat.

## Plan

1. Test ordinary begin, queue add, next --brief, begin --from, compact, finish and archive. 2. Update core/task-template.md, the lean writer, queue writer, guidance, examples and tests. Reuse one explanation. Keep Goal, Plan and old commands compatible. 3. From harness run node tools/render.cjs and node --test task-system/tests/test_lean_flow.js task-system/tests/test_queue_flow.js task-system/tests/test_board_context.js plus the new examples.

## Files

- harness/core/AGENTS.md (+7 -3, 73 lines)
- harness/core/task-template.md (+4 -4, 30 lines)
- harness/skills/experiment-queue/SKILL.md (+2 -2, 70 lines)
- harness/task-system/lean.js (+9 -5, 405 lines)
- harness/task-system/plain-english.js (+37 -0, 37 lines)
- harness/task-system/queue-routing.js (+1 -1, 38 lines)
- harness/task-system/queue.js (+11 -7, 781 lines)
- harness/task-system/tests/test_lean_flow.js (+1 -1, 569 lines)
- harness/task-system/tests/test_plain_english.js (+78 -0, 78 lines)

## Checked

- `node --test harness/task-system/tests/test_lean_flow.js harness/task-system/tests/test_queue_flow.js harness/task-system/tests/test_board_context.js harness/task-system/tests/test_plain_english.js -> exit 0`
- verdict: adopted (adopt if: Exactly one populated In plain English heading follows the title on both kinds of record. A reader can find the purpose, plan, evidence and caveat without chat.); result docs/tasks/checks/02.json sha256 b48b5f74a921; row in docs/tasks/results.jsonl. Commit docs/tasks/checks/02.json with the work: an item that needs this result starts once it is committed
- cost: 3 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_plain_english.js::an ordinary record keeps the purpose and the failed check when a later check passes, harness/task-system/tests/test_plain_english.js::one explanation reaches both briefs, the task, the result and the archive, harness/task-system/tests/test_plain_english.js::old goal text works with or without an embedded explanation and a changed goal replaces stale wording
- new duplicate blocks: 0
- complexity share (functions over 10): 0.51 (was 0.52)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 519 words
- repo structure, begin → now: code files 399 → 401; lines 55,580 → 55,703; median length 92; 90th percentile length 282 → 279; over 400 lines 25; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,757; internal imports 510 → 516; import cycles 3; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/lean-board.js (by 24 files)

## Left over

A reader still needs to check the words against the evidence.
