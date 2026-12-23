---
verdict: adopted
session: 8c586c1e-ffd7-4921-bfd5-ca614ebb4d8a
task: 138
id: cand-receipt
title: Candidate 5: a receipt for comparisons
status: done
rank: 10
waits_on: cand-check
adopt_if: Tests catch a changed input, a changed setting, a dropped item and an ignored file; ordinary items gain no command and no output.
changed_by: 8c586c1e-ffd7-4921-bfd5-ca614ebb4d8a
---
# Candidate 5: a receipt for comparisons

## Goal

Make a comparison traceable, and only when an item compares two runs. No model use.

## Plan

1. An item that names two sides records for each: input files and hashes, settings, dropped items, command and exit code. 2. finish lists undeclared differences and will not mark the result adopted while one is open. 3. It records which field each headline number came from and warns about missing ones. 4. It refuses a result file Git ignores unless kept-data lists its hash. 5. Reuse verified-check.js and the result row. Write docs/harness-investigation/overnight-2026-12-23/cand-receipt.md.
