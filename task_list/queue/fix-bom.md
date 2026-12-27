---
verdict: adopted
session: 632b3925-1f18-4ede-a963-fe4262ae8520
task: 211
id: fix-bom
title: Read Python files that start with a byte-order mark
status: done
rank: 18
waits_on: 
adopt_if: A deep function in a file with the marker is reported with its true depth. The new test fails on the parent. The step comparison and the full suite pass.
changed_by: 632b3925-1f18-4ede-a963-fe4262ae8520
---
# Read Python files that start with a byte-order mark

## Goal

The nesting check must work on Python files that Windows PowerShell wrote.

## Plan

1. Show the failure on the parent with a file that starts with the marker. 2. Drop the marker before parsing in checks/complexity.py. 3. Add one test. 4. Run the step comparison and the suite.
