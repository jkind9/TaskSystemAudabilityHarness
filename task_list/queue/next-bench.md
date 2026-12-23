---
verdict: adopted
session: c5624bcd-7707-444d-99ee-e1f6bb7476bf
task: 150
id: next-bench
title: Bench: ask open questions, audit single tasks and count timed-out sessions
status: done
rank: 1
waits_on: 
adopt_if: All tests in tools/discern/tests pass, and the audit of night-final finds the 10 of 85 results that changed after closing.
changed_by: c5624bcd-7707-444d-99ee-e1f6bb7476bf
---
# Bench: ask open questions, audit single tasks and count timed-out sessions

## Goal

The measures needed by the later items exist and are tested before any build changes. No model.

## Plan

1. tools/discern/reader.cjs: add an open mode that asks what the reader learned, what they would do next and what could make it wrong, without using our report headings. Mark the reply against the saved answer and the benchmark score, and count weak results the reader was told to rely on. Keep the mismatched-report control and the old mode. 2. tools/discern/audit.cjs: read single-task runs as well as queues. Count a check typed in with the same number as empty. 3. tools/discern/run.cjs: leave a timed-out session with no token count out of token totals and say so. 4. Add a test for each. Run: node --test tools/discern/tests/*.test.cjs. 5. Rerun the audit on private/discern/campaigns/night-final. Write docs/harness-investigation/next-version/next-bench.md.
