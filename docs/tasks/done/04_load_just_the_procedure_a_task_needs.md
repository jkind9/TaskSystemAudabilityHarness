---
id: "04"
title: Load just the procedure a task needs
status: done
session: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
item: p05-guide
files:
  - study/guide.cjs
  - study/guide.test.cjs
  - harness/core/AGENTS.md
  - harness/skills/experiment-queue/SKILL.md
  - harness/task-system/tests/test_instruction_load.js
  - harness/tools/render.cjs
created: 2026-12-14
---
# Load just the procedure a task needs

## In plain English

Workers can spend time rereading instructions for other jobs. Keep the rules that always apply in view. Check that a moved or outdated paragraph cannot mislead the worker.

The requested procedure and permanent rules reached the local reader. A moved section worked. A stale or ambiguous one stopped the lookup. Only the local receiver was measured. Native delivery and tokens remain unknown.

## Goal

Isolate on-demand guidance using full logs on fixed dev.

Adopt if: Every required fact remains reachable. All stale references resolve to the correct version or visibly block. No obsolete direction wins. Fewer bytes reach the receiver including all lookups.

## Plan

1. Compare the full procedure with named sections. Keep current owner limits, privacy, ownership, safety, preservation, plain writing and honest reporting identical. Keep rare examples available locally.
2. Run `node --test study/guide.test.cjs harness/task-system/tests/test_instruction_load.js`. Move a section, rename a helper and quote an obsolete instruction. Test fresh, stale and missing references.
3. Record every fetched section, byte and retry. Use the local receiver to check what arrived. Record actual client acceptance as unmeasured.

Estimate: 35 min offline.

## Files

- study/guide.cjs (+15 -0, 15 lines)
- study/guide.test.cjs (+37 -0, 37 lines)

## Checked

- `node --test --test-concurrency=2 --test-reporter=spec study/guide.test.cjs harness/task-system/tests/test_instruction_load.js -> exit 0`
- verdict: adopted (adopt if: Every required fact remains reachable. All stale references resolve to the correct version or visibly block. No obsolete direction wins. Fewer bytes reach the receiver including all lookups.); result docs/tasks/checks/04.json sha256 b016c7aa98b5; row in docs/tasks/results.jsonl. Commit docs/tasks/checks/04.json with the work: an item that needs this result starts once it is committed
- cost: 1 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: study/guide.test.cjs::the recipient gets the same permanent rules and whole current procedure with either layout, study/guide.test.cjs::a changed helper, lost section or duplicate blocks use, while a move and quoted old text do not
- new duplicate blocks: 0
- complexity share (functions over 10): 0 (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 194 words
- repo structure, begin → now: code files 411 → 413; lines 56,633 → 56,685; median length 90; 90th percentile length 279; over 400 lines 25; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,757 → 3,763; internal imports 527 → 528; import cycles 3; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/lean-board.js (by 25 files)
- repo repetition counts matching lines across the checkout. The duplicate check needs 6 meaningful added lines in one run.

## Left over

Only the local receiver was measured. Native delivery and tokens remain unknown.
