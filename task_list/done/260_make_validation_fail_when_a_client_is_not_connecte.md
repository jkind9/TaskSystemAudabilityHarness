---
id: "260"
title: Make validation fail when a client is not connected to the harness
usage_receipt: 6655a9d774aa009da72b8e50fabd58fdcd5e39027368c3880efa38539d5c349d
status: done
session: 458865af-8c39-43a9-8888-fd00ede82cb0
item: validate-settings
files:
  - harness/optional/validate.cjs
  - harness/optional/tests/test_validate_install.js
  - harness/tools/render.cjs
  - harness/tools/install.cjs
  - docs/harness-investigation/build/validate-settings.md
  - README.md
  - HANDOVER.md
  - harness/README.md
  - harness/task-system/tests/test_uninstall.js
  - harness/task-system/tests/test_install_links.js
created: 2026-12-30
---
# Make validation fail when a client is not connected to the harness

## Goal

Can validation pass while the write guard is disconnected?

Adopt if: Validation exits 1 when either client's hooks are removed, when Codex's hook file is missing and when a needed setting is gone. A normal install with the user's own extra settings still passes. The suite passes.

## Plan

1. The independent check of fix-validate removed hooks from .claude/settings.json, then .codex/hooks.json, then project_doc_max_bytes from config.toml. Validation exited 0 each time. The same gap is in the parent 2265e7a. 2. Reproduce it in a disposable home. 3. Compare the installed settings with what the installer writes, using the installer's own list. Allow extra settings that belong to the user. 4. Name the missing setting in the failure. 5. Repeat install, validate and uninstall for both clients, with and without a home.

## Files

- HANDOVER.md (+1 -1, 54 lines)
- README.md (+2 -2, 93 lines)
- docs/harness-investigation/build/validate-settings.md (+151 -0, 151 lines)
- harness/README.md (+2 -1, 582 lines)
- harness/optional/tests/test_validate_install.js (+127 -0, 127 lines)
- harness/optional/validate.cjs (+80 -25, 264 lines)
- harness/task-system/queue.js (+2 -2, 800 lines)
- harness/task-system/tests/test_install_links.js (+65 -0, 65 lines)
- harness/task-system/tests/test_lean_flow.js (+1 -1, 649 lines)
- harness/tools/install.cjs (+12 -7, 215 lines)
- harness/tools/render.cjs (+20 -12, 80 lines)

## Checked

- `node tools/redesign/run-harness-tests.cjs . -> exit 0, 499 of 502 passed, 3 skipped; node --test optional/tests/*.js -> 32 passed`
- verdict: adopted (adopt if: Validation exits 1 when either client's hooks are removed, when Codex's hook file is missing and when a needed setting is gone. A normal install with the user's own extra settings still passes. The suite passes.); result docs/harness-investigation/build/validate-settings.md sha256 b4bab0371414; row in task_list/results.jsonl. Commit docs/harness-investigation/build/validate-settings.md with the work: an item that needs this result starts once it is committed
- cost: 200 min from begin to finish; Claude tokens priced as 29,936,009 input tokens (input ×1: 1,244; cache write ×1.25: 10,229,385, ×2: 0; cache read ×0.1: 121,146,491; output ×5: 1,006,677); 1 session
- tests the diff adds: harness/optional/tests/test_validate_install.js::validation names each missing connection and repairs nothing, harness/optional/tests/test_validate_install.js::validation passes beside the user\, harness/optional/tests/test_validate_install.js::validation writes nothing in the home, whether it passes or a late check fails, harness/optional/tests/test_validate_install.js::validation refuses a missing or damaged install record in one sentence, harness/task-system/tests/test_install_links.js::an old harness link named through another link is retired, harness/task-system/tests/test_install_links.js::an old harness link is retired when the folder it named is gone, harness/task-system/tests/test_install_links.js::a personal link is kept, even when the old harness linked to the same folder, harness/task-system/tests/test_install_links.js::a second install that names the home through a link still restores the first backup
- new duplicate blocks: 0
- complexity share (functions over 10): 0.42 (was 0.45)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 2 in 1546 words: same-opening "the", bold-labels "3 items"
- repo structure, begin → now: code files 281 → 292; lines 38,440 → 40,749; median length 97 → 99; 90th percentile length 263 → 280; over 400 lines 16 → 18; over 800 lines 1; deepest folder level 4; lines in repeated 6-line blocks 887 → 900; internal imports 420 → 448; import cycles 0 → 1; largest harness/scripts/lib/install-lifecycle.js (1,209 lines); fullest folder harness/task-system/tests (58 code files); most imported harness/task-system/tests/queue-fixture.js (by 40 files)
- repo repetition counts matching lines across the checkout. The duplicate check needs 6 meaningful added lines in one run.
- also changed, not this task's: 47 files (not judged)

## Left over

Uninstall can leave some user files in the backup folder after an upgrade from dev; uninstall-restore covers it. No Linux or macOS run yet.
