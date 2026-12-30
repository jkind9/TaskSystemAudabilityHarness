---
id: exclusive-claims
title: Refuse a second claim on a file already claimed
status: queued
rank: 2
waits_on: 
adopt_if: All 12 second claims are refused before a record opens. The first writer keeps the file. Takeover and release still work. The suite and step comparison pass.
changed_by: 91b5b0a9-96e0-4fc2-9830-0e3ceb8fbffb
---
# Refuse a second claim on a file already claimed

## Goal

Can two sessions still be given the same file?

## Plan

1. Reproduce the fault with node tools/redesign/8-conductor/delegation-rehearsal.cjs. Both builds warned and allowed all 12 second claims. 2. Make begin and files add refuse a path that another session's open task lists. Name the task holding it. Check globs and renamed paths. 3. Keep adopt, release and an explicit owner decision to share working. 4. Test two sessions claiming at once. Repeat three times. 5. Run the suite and the step comparison.
