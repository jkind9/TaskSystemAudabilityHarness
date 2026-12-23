---
verdict: not-adopted
session: c5624bcd-7707-444d-99ee-e1f6bb7476bf
task: 151
id: next-report
title: Change 1: a closing report built from the records
status: done
rank: 2
waits_on: next-bench:adopted
adopt_if: After subtracting the mismatched-report control, readers get at least 30 points more right than on the reports as sent. They are told to rely on no more weak results. Reports average 150 words or fewer. The suite passes.
changed_by: c5624bcd-7707-444d-99ee-e1f6bb7476bf
---
# Change 1: a closing report built from the records

## Goal

The owner can read what was found, the main limit and the commit for each item.

## Plan

1. In private/candidate-overnight: git switch -c next fa2be3b. 2. Bring over only the closing report from 9dd832c: closing-report.js, its call when a queue ends, the Found line, the summary wording and its three tests. Leave out the second check, comparison receipt and shared helpers. Add the commit to each line. 3. Run the suite: cd harness && env -u ECC_TASK_FLOW node --test task-system/tests/*.js scripts/hooks/tests/*.js. 4. From the 12 saved lean sessions (b05f3ad in night-lean and night-full), take each report as sent and build the new report from the same records. 5. Read all 24 twice with the open reader, at most 1.0 million tokens. 6. Write docs/harness-investigation/next-version/next-report.md. Revert the commit if it misses.
