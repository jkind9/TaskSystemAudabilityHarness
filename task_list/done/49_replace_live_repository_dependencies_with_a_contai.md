---
id: "49"
title: Replace live repository dependencies with a contained handover case
status: done
session: 01a21999-e9cb-73d3-a5ec-394dfb42b9de
files:
  - follow-up/study-006/e2e/replay.cjs
  - follow-up/study-006/e2e/profile.cjs
  - follow-up/study-006/e2e/isolation.cjs
  - follow-up/study-006/e2e/contained.test.cjs
  - follow-up/study-006/fixtures/handover/board.cjs
  - follow-up/study-006/e2e/campaign.cjs
  - follow-up/study-006/e2e/manifest.cjs
  - follow-up/study-006/protocol.json
  - harness/core/AGENTS.md
  - harness/skills/experiment-queue/SKILL.md
  - harness/task-system/lean.js
  - harness/task-system/queue.js
  - harness/task-system/queue-check.js
  - harness/task-system/queue-page.js
  - harness/task-system/session-page.js
  - harness/task-system/tests/test_lean_flow.js
  - harness/task-system/tests/test_session_page_changes.js
  - follow-up/study-006/e2e/scenarios.cjs
  - follow-up/study-006/e2e/local.test.cjs
  - follow-up/study-006/e2e/outcome-cost.cjs
  - follow-up/study-006/results/contained-ready.json
  - harness/task-system/tests/test_queue_integrity.js
  - follow-up/study-006/README.md
  - follow-up/study-006/overnight-prompt.md
created: 2026-11-26
---
# Replace live repository dependencies with a contained handover case

## Goal

Reproduce the historical handover and queue tasks using only checked-in test data and disposable directories.

## Plan

1. Build a small board from the historical case contract and replace live path probes with contained controls. 2. Stage fresh campaign identifiers and the candidate and preserve previous receipts. 3. Run offline comparisons and isolation tests only.

## Files

- follow-up/study-006/README.md (+22 -19, 56 lines)
- follow-up/study-006/e2e/campaign.cjs (+25 -28, 284 lines)
- follow-up/study-006/e2e/contained.test.cjs (+44 -0, 44 lines)
- follow-up/study-006/e2e/isolation.cjs (+11 -8, 278 lines)
- follow-up/study-006/e2e/local.test.cjs (+21 -19, 481 lines)
- follow-up/study-006/e2e/manifest.cjs (+19 -10, 32 lines)
- follow-up/study-006/e2e/outcome-cost.cjs (+3 -1, 63 lines)
- follow-up/study-006/e2e/profile.cjs (+4 -4, 128 lines)
- follow-up/study-006/e2e/replay.cjs (+15 -35, 173 lines)
- follow-up/study-006/e2e/scenarios.cjs (+12 -12, 442 lines)
- follow-up/study-006/fixtures/handover/board.cjs (+50 -0, 50 lines)
- follow-up/study-006/overnight-prompt.md (+49 -0, 49 lines)
- follow-up/study-006/protocol.json (+79 -12, 168 lines)
- follow-up/study-006/results/contained-ready.json (+459 -0, 459 lines)
- harness/core/AGENTS.md (+1 -1, 59 lines)
- harness/skills/experiment-queue/SKILL.md (+7 -12, 64 lines)
- harness/task-system/lean.js (+2 -2, 344 lines)
- harness/task-system/queue-check.js (+4 -1, 52 lines)
- harness/task-system/queue-page.js (+16 -4, 132 lines)
- harness/task-system/queue.js (+48 -17, 700 lines)
- harness/task-system/session-page.js (+140 -0, 140 lines)
- harness/task-system/tests/test_lean_flow.js (+1 -1, 534 lines)
- harness/task-system/tests/test_queue_integrity.js (+1 -1, 347 lines)
- harness/task-system/tests/test_session_page_changes.js (+92 -0, 92 lines)

## Checked

- `node --test follow-up/study-006/e2e/*.test.cjs -> 41 passed. Headless isolation, dry, comparator and replay returned exit 0. A fresh checkout matched all 43 frozen inputs and the four case lists.`
- cost: 30 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- new duplicate blocks: 0
- complexity share (functions over 10): 0.52 (was 0.54)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 1 in 1741 words: same-opening "a"
- repo structure, begin → now: code files 356 → 360; lines 50,796 → 51,161; median length 89; 90th percentile length 299 → 289; over 400 lines 26; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,731; internal imports 394 → 406; import cycles 4; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (52 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

84 scored cases await release. The offline close command also enrolled its caller as a queue owner in both current harnesses. Six optional before-and-after cases have separate ceilings.
