---
verdict: adopted
session: 458865af-8c39-43a9-8888-fd00ede82cb0
task: 278
id: core-freeze
title: Name the exact build to compare and ship
status: done
rank: 7
waits_on: fix-validate:adopted,exclusive-claims:adopted,ci-suite:adopted,validate-settings:adopted,trim-messages:adopted,record-check:adopted
adopt_if: Every check passes on one named commit. Any missing dev fix is named with a reason.
changed_by: 91b5b0a9-96e0-4fc2-9830-0e3ceb8fbffb
---
# Name the exact build to compare and ship

## Goal

Which commit are we deciding on?

## Plan

1. Choose one candidate commit after the repairs. 2. Run the suite, gate.cjs c423e6b <commit> --final and the installation check on it. Run the tool tests. 3. Check that dev 90e0bd3 holds no fix the build lacks. 4. Record the commit and hashes. Any later harness change needs a new freeze.
