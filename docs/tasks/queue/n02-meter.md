---
verdict: adopted
session: 01a27174-790a-7123-9d0b-62652fc94ee5
task: 01
id: n02-meter
title: Reconcile resumed usage
status: done
rank: 2
waits_on: n01-isolate
adopt_if: No missing or double-counted reads on known streams. Ambiguity blocks savings.
changed_by: 01a2713d-23b4-7ed2-a7d2-dac540cdddb1
---
# Reconcile resumed usage

## Goal

Test a running counter and a reset counter using cases 27 and 28. Distinguish duplicate messages and missing output. Keep official totals untouched.

## Plan

1. Use ../../docs/harness-investigation/next-stage.md, item n02-meter. Allow 30 minutes. 2. Work offline here only and add the discriminating control. 3. Check with node --test study/meter.test.cjs plus the new regression. Record outcome and limits.
