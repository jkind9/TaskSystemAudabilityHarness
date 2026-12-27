---
skipped_because: The owner will not read the eight pairs. gate-readers has models read them blind and reports the choices as model preferences.
id: gate-reading
title: The owner compares eight hidden pairs
status: skipped
rank: 40
waits_on: gate-audit:result,owner: read private/gate-reading.md and write A, B or tie after each pair
adopt_if: The owner picks the new build in at least seven of eight.
changed_by: 29b0edf4-2108-437c-bd8f-9aa97040d8f5
---
# The owner compares eight hidden pairs

## Goal

The owner compares eight hidden pairs

## Plan

1. Use the page saved by gate-audit. Never regenerate it after reading starts. 2. Keep the key and results hidden until all eight choices are recorded. Only the owner answers.
