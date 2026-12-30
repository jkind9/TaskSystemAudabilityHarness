---
id: freeze-check
title: Check every correction and settle the build to freeze
status: queued
rank: 135
waits_on: later-work:adopted, early-look, practice-again:adopted, second-look-2, codex-lead-bug, prep-readers:adopted, fix-citations:adopted, keep-list:adopted, style-pilot, fix-verdict:adopted, core-parity:adopted, grader-proof:adopted
adopt_if: All checks pass on one named commit and every earlier result on it is either verified or listed as unproven.
changed_by: 29b0edf4-2108-437c-bd8f-9aa97040d8f5
---
# Check every correction and settle the build to freeze

## Goal

Name the exact commit to freeze, with proof that every retained change still passes.

## Plan

1. Read each build result since build-setup and check its evidence against the current tree. 2. Run the full suite with Node 22 and Node 24, the direct checks and gate.cjs --final on the chosen commit. 3. Repeat fix-verdict with an incorrect measurement and a named check. Confirm the build includes every retained core-parity fix. 4. List what stays unproven.
