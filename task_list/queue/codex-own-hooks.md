---
id: codex-own-hooks
title: Keep hooks the user adds to Codex's hook file
status: queued
rank: 10.5
waits_on: validate-settings:adopted,core-freeze:adopted
adopt_if: A hook the user adds to .codex/hooks.json after installing survives a session start, a validation and an uninstall. The harness's own hooks still load. The suite passes.
changed_by: 458865af-8c39-43a9-8888-fd00ede82cb0
---
# Keep hooks the user adds to Codex's hook file

## Goal

Does the harness erase hooks a user adds to Codex after installing?

## Plan

1. The independent check of validate-settings added a hook to .codex/hooks.json in a disposable home and ran validation. The hook was gone. The installed file is a hard link to generated/codex-hooks.json, which render() rewrites. The parent does the same at session start. 2. Reproduce it on the frozen build and on dev 90e0bd3, so the report can say whether it is new. 3. Merge the harness hooks into the user's file, as the installer does for Claude's settings. 4. Torashin's fork has the same fault, so it offers no fix. 5. Test install, session start, validation, upgrade and uninstall. This needs a new freeze if it changes the frozen build, so settle it with release-package.
