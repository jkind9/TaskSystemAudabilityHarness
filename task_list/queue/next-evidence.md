---
verdict: adopted
session: c5624bcd-7707-444d-99ee-e1f6bb7476bf
task: 153
id: next-evidence
title: Change 2: evidence lines written by the tool
status: done
rank: 3
waits_on: next-report
adopt_if: It finds all 10 changed results and every planted fault, with no false alarm on the other 75. An unchanged item gains only its label. The suite passes.
changed_by: c5624bcd-7707-444d-99ee-e1f6bb7476bf
---
# Change 2: evidence lines written by the tool

## Goal

A reader can see what proves each result without trusting the worker's wording. No model.

## Plan

1. On branch next, save the command, exit code, output hash, result hash and commit when finish runs a check. 2. Label each check run by the tool or reported by the worker. 3. When the report or record is shown, recheck each result file against its saved hash and say changed after closing if it differs. If next-report was reverted, show the labels in the task record. 4. Leave tool cache folders out of the file list. 5. Replay the 85 saved single records from night-final. Plant a changed file, a check that never ran and a missing commit. 6. Run the suite. Write docs/harness-investigation/next-version/next-evidence.md. Revert if it misses.
