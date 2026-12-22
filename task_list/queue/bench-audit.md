---
verdict: adopted
session: 8c586c1e-ffd7-4921-bfd5-ca614ebb4d8a
task: 130
id: bench-audit
title: Bench: score auditability from saved runs
status: done
rank: 2
waits_on: bench-arms
adopt_if: Every planted fault is flagged, untouched copies raise no hash or invented-check flag that a hand check does not confirm, and the two saved passes give false-success rates within 20 points of each other.
changed_by: 8c586c1e-ffd7-4921-bfd5-ca614ebb4d8a
---
# Bench: score auditability from saved runs

## Goal

Turn auditability into numbers a script can check, and prove the script catches bad records. No model use.

## Plan

1. Write tools/discern/audit.cjs. Per item it reports: the recorded result file matches its hash; the check named in the record really ran, after the answer was last changed; the share of summary numbers found in the result file; the record says adopted or measured although the benchmark score is below 2 (false success). 2. Plain Luna is scored on what it leaves: commits, commands and final message. 3. Copy saved queue-luna records and plant four faults: changed file, invented check, wrong number, false success. 4. Report the baseline for queue-luna. Write docs/harness-investigation/overnight-2026-12-23/bench-audit.md.
