---
verdict: adopted
session: 01a2a92b-341d-7a80-a925-eee8d35020a9
task: 199
id: fix-style-upgrade
title: Retire only the old managed writing style on a folder change
status: done
rank: 14
waits_on: fix-install-guide
adopt_if: Both previous builds upgrade in separate folders without a stale managed style. Keep personal choices and restore the earlier setup on removal. Check claims against saved files.
changed_by: 01a2a92b-341d-7a80-a925-eee8d35020a9
---
# Retire only the old managed writing style on a folder change

## Goal

Retire only the old managed writing style on a folder change

## Plan

1. Reproduce with distinct records in scratch homes. 2. Protect owner choices and test reinstall and removal. 3. Repeat upgrades three times. Retain failures and check unrelated settings.
