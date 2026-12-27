---
verdict: adopted
session: 632b3925-1f18-4ede-a963-fe4262ae8520
task: 219
id: fix-citations
title: Find commit IDs that hold no letter
status: done
rank: 20
waits_on: 
adopt_if: The test passes 32 times in a row, including runs whose commits share one second. A commit ID made of digits only is found.
changed_by: 632b3925-1f18-4ede-a963-fe4262ae8520
---
# Find commit IDs that hold no letter

## Goal

The citation check ignored about 4% of short commit IDs.

## Plan

1. Let the repository decide whether a number is a commit. 2. Test an ID without a letter. 3. Repeat the test 32 times.
