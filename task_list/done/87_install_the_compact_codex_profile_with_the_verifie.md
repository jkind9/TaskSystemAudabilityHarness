---
id: "87"
title: Install the compact Codex profile with the verified queue command
status: done
session: 01a22c43-d26b-7553-b4a3-9046cda8b950
files:
  - harness/tools/install-codex-lean.cjs
  - harness/tools/render.cjs
  - harness/core/CODEX-LEAN.md
  - harness/skills/experiment-queue/SKILL.md
  - harness/task-system/tests/test_install_codex_lean.js
  - harness/README.md
  - harness/core/codex-queue/SKILL.md
  - harness/tools/dispatch.cjs
  - harness/scripts/hooks/task-gate.js
  - harness/scripts/hooks/lean-stop-gate.js
  - harness/task-system/job-brief.js
created: 2026-11-30
---
# Install the compact Codex profile with the verified queue command

## Goal

Install the actual candidate in a dedicated Codex home with compact instructions, the pinned Superpowers catalog, four native hooks and working queue commands.

## Plan

1. Add the dedicated installer and shared hook renderer. 2. Exercise real hooks, preserved profile files and queue instructions in an isolated home. 3. Check and record the measured install.

## Files

- harness/README.md (+22 -0, 652 lines)
- harness/core/CODEX-LEAN.md (+9 -0, 9 lines)
- harness/core/codex-queue/SKILL.md (+16 -0, 16 lines)
- harness/scripts/hooks/lean-stop-gate.js (+3 -2, 41 lines)
- harness/scripts/hooks/task-gate.js (+4 -3, 211 lines)
- harness/task-system/job-brief.js (+1 -1, 40 lines)
- harness/task-system/tests/test_install_codex_lean.js (+70 -0, 70 lines)
- harness/tools/dispatch.cjs (+3 -1, 295 lines)
- harness/tools/install-codex-lean.cjs (+110 -0, 110 lines)
- harness/tools/render.cjs (+11 -7, 90 lines)

## Checked

- `node --test harness/task-system/tests/test_install_codex_lean.js harness/task-system/tests/test_queue_routing.js harness/task-system/tests/test_lean_owner.js -> 22 passed. The real release installed 16 skills and the native PreToolUse response denied an unclaimed patch. Render succeeded.`
- cost: 10 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_install_codex_lean.js::dedicated Codex profile installs the supplied skills and runs its four native hooks, harness/task-system/tests/test_install_codex_lean.js::profile setup preserves unrelated files and refuses a conflicting skill before writing the profile
- new duplicate blocks: 0
- complexity share (functions over 10): 0.66 (was 0.72)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 1 in 643 words: same-opening "the"
- repo structure, last commit → now: code files 369 → 373; lines 51,854 → 52,281; median length 92; 90th percentile length 282; over 400 lines 25; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,733 → 3,739; internal imports 431 → 442; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/lean-board.js (by 25 files)
- repo repetition counts matching lines across the checkout. The duplicate check needs 6 meaningful added lines in one run.

## Left over

Full four-way model trials are tracked on the study board.
