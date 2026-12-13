---
verdict: adopted
session: 01a27174-790a-7123-9d0b-62652fc94ee5
task: 11
id: n12-reviews
title: Test two blind reviews of one revision
status: done
rank: 12
waits_on: n11-route
adopt_if: Reject mismatched packets and shared errors. A missing reviewer cannot count as agreement.
changed_by: 01a2713d-23b4-7ed2-a7d2-dac540cdddb1
---
# Test two blind reviews of one revision

## Goal

Prepare an identical review packet, two isolated simulated replies and an evidence-led reconciliation. Keep dissent, omissions and total cost.

## Plan

1. Use ../../docs/harness-investigation/next-stage.md, item n12-reviews. Allow 35 minutes. 2. Work offline here only and add the discriminating control. 3. Check with node --test study/reviews.test.cjs plus the new regression. Record outcome and limits.
