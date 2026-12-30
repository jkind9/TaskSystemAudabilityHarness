---
id: uninstall-restore
title: Give every user file back after an upgrade from dev and an uninstall
status: queued
rank: 10.6
waits_on: validate-settings:adopted,core-freeze:adopted
adopt_if: After dev 90e0bd3 is installed, upgraded to the smaller build and uninstalled, every earlier user file is back in place with the same hash, output styles included. The same holds when the home is reached by a short name. If anything cannot be put back, uninstall says so and names the backup. The suite passes.
changed_by: 458865af-8c39-43a9-8888-fd00ede82cb0
---
# Give every user file back after an upgrade from dev and an uninstall

## Goal

Does the way back from the smaller build return everything the user had?

## Plan

1. The independent check of validate-settings at 27b9d02 deleted no user file, but some stayed in .agents/harness-backups after uninstall. 2. Reproduce the serious case: a home with its own .claude/output-styles file and a chosen style, dev 90e0bd3 installed, upgraded in the same checkout to the smaller build, then uninstalled. A harness link sat where the user's folder had been. The parent has this fault too. This is the upgrade planned for dev. 3. Reproduce the smaller cases: a home installed by its long path and then its Windows short path, a junction removed between installs or before uninstall, and a lost install record followed by a reinstall. 4. Fix the serious case and the short path. For the rest, make uninstall say what it could not put back and where the backup is. 5. Say in the report whether the frozen build needs a new freeze. 6. Before writing a fix, read commits 23bd028 and 2b68399 on local branch torashin-main. They undo an install that was cut off and keep the user's own hooks and files. Take ideas and name the commit. Do not merge the branch. 7. Add a cut-off install and a cut-off uninstall to the tests.
