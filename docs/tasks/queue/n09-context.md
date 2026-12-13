---
verdict: adopted
session: 01a27174-790a-7123-9d0b-62652fc94ee5
task: 08
id: n09-context
title: Reduce repeated reading
status: done
rank: 9
waits_on: n08-style
adopt_if: Zero unchanged board text. The omitted failure and moved reference remain recoverable.
changed_by: 01a2713d-23b4-7ed2-a7d2-dac540cdddb1
---
# Reduce repeated reading

## Goal

Compare full output with bounded observations and targeted reference lookup. Measure bytes and retrieval on first use, repeat and restart.

## Plan

1. Use ../../docs/harness-investigation/next-stage.md, item n09-context. Allow 25 minutes. 2. Work offline here only and add the discriminating control. 3. Check with node --test study/context.test.cjs plus the new regression. Record outcome and limits.
