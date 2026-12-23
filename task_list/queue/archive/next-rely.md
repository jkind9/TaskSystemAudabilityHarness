---
verdict: not-adopted
session: c5624bcd-7707-444d-99ee-e1f6bb7476bf
task: 156
id: next-rely
title: Change 5: ask whether each result can be relied on
status: done
rank: 6
waits_on: next-retire
adopt_if: At least 2 fewer weak answers closed as good, at most 1 more right answer marked no or unsure, tokens up by no more than 15 percent, and the suite passes. An unfinished run is inconclusive and the change is reverted.
changed_by: c5624bcd-7707-444d-99ee-e1f6bb7476bf
---
# Change 5: ask whether each result can be relied on

## Goal

Fewer weak answers closed as good, without making workers doubt sound ones.

## Plan

1. On branch next, have finish ask for yes, no or unsure with a reason, in place of the verdict measured. Old records must still read correctly. Rule for workers: if two ways of getting the main number disagree and you cannot show which is right, the answer is not yes. Show it in the report line. 2. Run the suite. 3. Run node tools/discern/run.cjs long --client codex --passes 1 --name next-rely --cap 5.5 --arms <commit before>,<commit after> --tasks calorimetry/equilibrium/1,nuclear_decay/decay_fit/1,nuclear_decay/decay_fit/2,bulk_rnaseq/de/1,calorimetry/equilibrium/0,nuclear_decay/decay_fit/0,cf_gwas/locus/2,cf_gwas/locus/12. The first four were weak in every candidate run of the final, the last four were right. 4. Before: closed as good means adopted or measured. After: it means yes. Also report the answer file's own usable flag for both, so relabelling alone is visible. 5. Write docs/harness-investigation/next-version/next-rely.md. Revert if it misses.
