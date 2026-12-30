---
verdict: adopted
session: 458865af-8c39-43a9-8888-fd00ede82cb0
task: 260
id: validate-settings
title: Make validation fail when a client is not connected to the harness
status: done
rank: 6.6
waits_on: fix-validate:adopted
adopt_if: Validation exits 1 when either client's hooks are removed, when Codex's hook file is missing and when a needed setting is gone. A normal install with the user's own extra settings still passes. The suite passes.
changed_by: 458865af-8c39-43a9-8888-fd00ede82cb0
---
# Make validation fail when a client is not connected to the harness

## Goal

Can validation pass while the write guard is disconnected?

## Plan

1. The independent check of fix-validate removed hooks from .claude/settings.json, then .codex/hooks.json, then project_doc_max_bytes from config.toml. Validation exited 0 each time. The same gap is in the parent 2265e7a. 2. Reproduce it in a disposable home. 3. Compare the installed settings with what the installer writes, using the installer's own list. Allow extra settings that belong to the user. 4. Name the missing setting in the failure. 5. Repeat install, validate and uninstall for both clients, with and without a home.
