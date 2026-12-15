---
id: "120"
title: Register JetBrains harness agents from a stable adapter folder
status: done
session: f9180f48-aa7e-4cf9-96aa-2d53c5b87b21
files:
  - harness/tools/coding-profile.cjs
  - harness/task-system/tests/test_coding_profile.js
created: 2026-12-12
---
# Register JetBrains harness agents from a stable adapter folder

## Goal

acp.json points at adapters installed in ~/.agents/coding-harness/acp, so IDE updates no longer break the Harness agents

## Plan

1. coding-profile.cjs installs both ACP adapters with npm into the profile folder and registers those paths. 2. ideConfig replaces an older harness entry (same env) instead of refusing. 3. Test the replacement rule. 4. Run the profile test and the full suite. 5. Run the script on this machine and check acp.json.

## Files

- harness/task-system/tests/test_coding_profile.js (+3 -0, 80 lines)
- harness/tools/coding-profile.cjs (+17 -4, 142 lines)

## Checked

- `env -u ECC_TASK_FLOW node --test task-system/tests/*.js scripts/hooks/tests/*.js -> 349 pass, 0 fail, 2 skipped (install history); node tools/coding-profile.cjs -> acp.json args point at ~/.agents/coding-harness/acp; ACP initialize to both adapters -> codex-acp 2.14.1 and claude-agent-acp 0.117.1 answered`
- cost: 3 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): 0 (was 0)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 121 words
- repo structure, begin → now: code files 356; lines 53,362 → 53,378; median length 96; 90th percentile length 313; over 400 lines 28; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 7,533 → 7,542; internal imports 361; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (53 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)
- repo repetition counts matching lines across the checkout. The duplicate check needs 6 meaningful added lines in one run.

## Left over

Not yet tried from inside PyCharm. Adapters update only when the script is run again. Setup does not trust the Codex hooks (fixed by hand on this machine); the task gate does not see files written by shell commands.
