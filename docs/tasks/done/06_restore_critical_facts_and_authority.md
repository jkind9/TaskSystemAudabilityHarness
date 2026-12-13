---
id: "06"
title: Restore critical facts and authority
status: done
session: 01a27174-790a-7123-9d0b-62652fc94ee5
item: n07-recovery
files:
  - harness/task-system/board-context.js
  - harness/task-system/session-page.js
  - harness/scripts/hooks/lean-session-note.js
  - harness/task-system/tests/test_board_context.js
  - harness/task-system/lean.js
  - harness/task-system/queue.js
  - study/frozen.cjs
created: 2026-12-13
---
# Restore critical facts and authority

## Goal

Reproduce the missing standing rule on both old trees. Restore active holds once per context. Separate steering from claiming and require authorized takeover.

Adopt if: No lost rule or unauthorized claim after pause, resume, cancel or compaction.

## Plan

1. Use ../../docs/harness-investigation/next-stage.md, item n07-recovery. Allow 35 minutes. 2. Work offline here only and add the discriminating control. 3. Check with node --test harness/task-system/tests/test_board_context.js plus the new regression. Record outcome and limits.

## Files

- harness/task-system/board-context.js (+22 -12, 182 lines)
- harness/task-system/lean.js (+18 -0, 430 lines)
- harness/task-system/tests/test_board_context.js (+46 -0, 276 lines)
- study/frozen.cjs (+31 -0, 31 lines)

## Checked

- `node --test --test-timeout=120000 harness/task-system/tests/test_board_context.js study/frozen.cjs -> exit 0`
- verdict: adopted (adopt if: No lost rule or unauthorized claim after pause, resume, cancel or compaction.); result docs/tasks/checks/06.json sha256 fde38f22651b; row in docs/tasks/results.jsonl. Commit docs/tasks/checks/06.json with the work: an item that needs this result starts once it is committed
- cost: 2 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_board_context.js::critical facts return after compact, lost delivery, changed hold and cancellation, harness/task-system/tests/test_board_context.js::critical facts do not grant authority to steerers or replacement sessions
- new duplicate blocks: 0
- complexity share (functions over 10): 0.58 (was 0.52)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 143 words
- repo structure, begin → now: code files 403 → 404; lines 55,893 → 55,998; median length 92; 90th percentile length 279; over 400 lines 25; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,757; internal imports 513 → 514; import cycles 3; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/tests/queue-fixture.js (by 23 files)

## Left over

Grant file assumes a trusted controller and serial calls. Without it legacy takeover is unchanged. Hook output does not establish host delivery.
