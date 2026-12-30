---
verdict: adopted
session: 01a2c71b-7604-76a0-9648-eec90aa27a35
task: 250
id: quota-restart
title: Keep the DISCERN quota stop through a restart
status: done
rank: 18.1
waits_on: cost-rehearsal
adopt_if: No new job starts from a bare restart after quota or missing usage. Only a separately cleared simulated retry starts and counts both charges exactly once. No real allowance is inferred.
changed_by: 01a2c71b-7604-76a0-9648-eec90aa27a35
---
# Keep the DISCERN quota stop through a restart

## Goal

Can the same campaign stop after quota until allowance is verified, while preserving valid explicit retry and historical limits?

## Plan

1. Reproduce using offline callbacks for coding and quick runs. 2. Retain prior attempts and require evidence of renewed clearance linked to the same plan and refusal before another launch. Never clear missing usage. Preserve historical thresholds, matched retry rules, cap accounting and frozen evidence. 3. Run node --test tools/discern/tests/*.test.cjs with three restart checks and independent verification. Zero model calls. Report unsupported live checks.
