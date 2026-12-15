---
id: "122"
title: Gate code files written by shell commands
status: done
session: f9180f48-aa7e-4cf9-96aa-2d53c5b87b21
files:
  - harness/tools/shell-writes.cjs
  - harness/tools/dispatch.cjs
  - harness/task-system/tests/test_shell_writes.js
created: 2026-12-12
---
# Gate code files written by shell commands

## Goal

A code file written by a shell command (redirect, tee, sed -i, cp/mv, PowerShell content cmdlets) passes the task and size gates like an edit-tool write

## Plan

1. shell-writes.cjs lists the files a command writes. 2. dispatch.cjs sends each as a Write to the PreToolUse gates, with ECC_PENDING_FILES. 3. Unit tests for the parser and a dispatch test for a refused second shell write. 4. Full suite. 5. T3 Codex test without naming a tool.

## Files

- harness/task-system/tests/test_shell_writes.js (+51 -0, 51 lines)
- harness/tools/dispatch.cjs (+15 -6, 302 lines)
- harness/tools/shell-writes.cjs (+65 -0, 65 lines)

## Checked

- `node --test task-system/tests/test_shell_writes.js -> 3 pass; full suite with ECC_TASK_FLOW unset -> 353 pass, 0 fail, 2 skipped; T3 Codex two-file test with no tool named -> second Set-Content write refused by TASK GATE`
- cost: 4 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_shell_writes.js::finds the files common shell and PowerShell writes target, harness/task-system/tests/test_shell_writes.js::reads, discarded output, directories and variables are not writes, harness/task-system/tests/test_shell_writes.js::a second code file written by a shell command is refused like an edit
- new duplicate blocks: 0
- complexity share (functions over 10): 0.8 (was 0.83)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 129 words
- repo structure, begin → now: code files 356 → 358; lines 53,431 → 53,556; median length 96; 90th percentile length 313; over 400 lines 28; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 7,533; internal imports 361 → 362; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (53 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

Writes whose path is in a variable, and writes from scripts (python -c, node -e), are still not seen.
