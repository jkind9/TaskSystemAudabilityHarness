---
verdict: adopted
session: 458865af-8c39-43a9-8888-fd00ede82cb0
task: 271
id: job-projects
title: Write the practice projects and hidden tests for the first run
status: done
rank: 6.92
waits_on: 
adopt_if: Untouched starts fail and right answers pass and each planted fault fails the piece it belongs to. Two different right answers both pass. Nothing in a project shows it is a test. A fresh checker agrees.
changed_by: 458865af-8c39-43a9-8888-fd00ede82cb0
---
# Write the practice projects and hidden tests for the first run

## Goal

Can a script tell right work from wrong work on three small realistic projects?

## Plan

1. Follow section 2 of docs/harness-investigation/build/real-use.md. Write the shop, bakery and small-fix projects with Git history, owner documents and hidden tests outside the project. 2. The writer sees the job wording but not the page of plain instructions and not our rules. The projects are for the first run only. 3. Prove each hidden test on an untouched start, a right answer, partly right answers and planted wrong ones. 4. Accept any reasonable way of meeting the request. 5. No model calls.
