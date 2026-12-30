---
verdict: adopted
session: 458865af-8c39-43a9-8888-fd00ede82cb0
task: 256
id: fix-validate
title: Make the installation check pass on the smaller build
status: done
rank: 1
waits_on: 
adopt_if: Validation reports pass in a clean clone and home. A planted fault still fails it. Uninstall restores the earlier files. The suite passes.
changed_by: 91b5b0a9-96e0-4fc2-9830-0e3ceb8fbffb
---
# Make the installation check pass on the smaller build

## Goal

Can a clean install of the smaller build be checked from start to finish?

## Plan

1. In a Git clone with a disposable home run node tools/install.cjs then node optional/validate.cjs from harness/. Reproduce the failure. It fails on 019c080 where a second write returned 0 and the check expected 2. It fails differently on 2f06f5c. 2. Decide for each failure whether the check is out of date or the build is wrong. Commit b87945c changed first-write counting. 3. Fix one cause at a time. 4. Repeat install, validate and uninstall for both clients. Confirm CI runs the same steps.
