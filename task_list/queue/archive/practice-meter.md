---
verdict: adopted
session: 01a2c6b4-bb20-7d43-b72f-a598427977eb
task: 234
id: practice-meter
title: Stop practice launches on incomplete costs or insufficient allowance
status: done
rank: 11
waits_on: meter-preflight:adopted
adopt_if: Offline probes show incomplete costs and quota stop new work, failed attempts survive resume, no duplicate charge occurs, and a practice job cannot launch without a sufficient verified bound.
changed_by: 01a2c6b4-bb20-7d43-b72f-a598427977eb
---
# Stop practice launches on incomplete costs or insufficient allowance

## Goal

Can the two practice runners account for every attempt without dispatching after a stop? Distinguish a pool error from an unbounded provider. Offline only.

## Plan

1. Reproduce partial, quota, resume and concurrent near-cap cases with fake workers. 2. Protect both practice entry points while preserving historical thresholds, inputs, retry rules and earlier evidence. Use proven reservations only. 3. Verify with offline tests including a pending low-memory lane. Document which provider limits still cannot be enforced. No paid calls.
