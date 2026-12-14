---
verdict: adopted
session: 01a273d4-21e6-7312-8801-9d140959a32e
task: 02
id: r03-english
title: Restore In plain English on tasks and queue items
status: done
rank: 3
waits_on: r02-arguments:adopted
adopt_if: Exactly one populated In plain English heading follows the title on both kinds of record. A reader can find the purpose, plan, evidence and caveat without chat.
changed_by: 01a27174-790a-7123-9d0b-62652fc94ee5
---
# Restore In plain English on tasks and queue items

## Goal

Put a useful explanation first on every new task and queue card.

## In plain English

A reader should understand the problem, why it matters and how we will check the change. Keep that explanation when a worker takes over, finishes or resumes the work.

## Plan

1. Test ordinary begin, queue add, next --brief, begin --from, compact, finish and archive. 2. Update core/task-template.md, the lean writer, queue writer, guidance, examples and tests. Reuse one explanation. Keep Goal, Plan and old commands compatible. 3. From harness run node tools/render.cjs and node --test task-system/tests/test_lean_flow.js task-system/tests/test_queue_flow.js task-system/tests/test_board_context.js plus the new examples.
