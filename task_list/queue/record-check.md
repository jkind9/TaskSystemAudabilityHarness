---
verdict: adopted
session: 458865af-8c39-43a9-8888-fd00ede82cb0
task: 269
id: record-check
title: Find out why the checks named in records do not match commands that ran
status: done
rank: 6.906
waits_on: trial-run:adopted
adopt_if: For each closed item in the trial it is settled whether the named check ran after the last change. The fault is placed in the records or in the audit script with evidence. A fault in the build is repaired and checked before the freeze.
changed_by: 458865af-8c39-43a9-8888-fd00ede82cb0
---
# Find out why the checks named in records do not match commands that ran

## Goal

When our record says a check passed, did that check really run?

## Plan

1. Run node tools/discern/audit.cjs private/discern/campaigns/trial-haiku and the same for trial-sonnet. On Haiku no named check matched a command that ran after the last change: 0 of 3 for dev and 0 of 2 for the candidate. On Sonnet it was 1 of 1 for both. 2. Read the --checked text of each item beside its event log. A first look suggests that Haiku names several scripts in one phrase, such as "python s1_structure.py to python s7_verify.py", or a check in words, which the script cannot match. That is a guess. 3. Settle each item by hand: did the named check run, and after the last change? 4. If the audit script is too strict, repair it and test it with true and false examples. If the records claim checks that did not run, repair the build with the smallest change and test it. The candidate already offers finish --run, which runs the check itself. 5. This matters because records you can trust are what the harness is for.
