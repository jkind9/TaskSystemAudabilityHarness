---
verdict: adopted
session: 01a2c6b4-bb20-7d43-b72f-a598427977eb
task: 242
id: practice-input-scope
title: Prepare only the two approved coding practice cases
status: done
rank: 14
waits_on: practice-meter
adopt_if: The tested preparation command selects only file_backup and etl_pipeline, leaves the full gate path intact and rejects invalid selection before reading a problem.
changed_by: 01a2c6b4-bb20-7d43-b72f-a598427977eb
---
# Prepare only the two approved coding practice cases

## Goal

Can the practice setup avoid opening all eight reserved problems? Preserve the original full render command for later gate setup. Offline synthetic checks only.

## Plan

1. Reproduce the all-problem selection with synthetic names and a fake renderer. 2. Expose a practice-only entry point limited to the two cases on the board. 3. Verify only those cases are addressed, full rendering remains available, and a wrong selector stops before opening a catalog. Use no live inputs or models.
