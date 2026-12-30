---
verdict: adopted
session: 01a2c6b4-bb20-7d43-b72f-a598427977eb
task: 233
id: meter-preflight
title: Check launch and spending controls without calling a model
status: done
rank: 10
waits_on: benchmark-plan:adopted
adopt_if: A repeatable offline check identifies which launches can stay within their limits and which require a repair or owner action. No spending or live changes.
changed_by: 01a2c6b4-bb20-7d43-b72f-a598427977eb
---
# Check launch and spending controls without calling a model

## Goal

Can this PC enforce approved trial limits, or do its launchers only report costs after a run? Distinguish a missing tool from a missing meter. Zero model calls.

## Plan

1. Inspect current local launchers, offline tool versions and authorised profiles without reading credentials, private conversations, hidden cases or changing settings. 2. Check existing spend tests and synthetic evidence for child, retry, quota and missing usage. 3. Identify the least expensive safe next step for each trial and hold unsupported launches.
