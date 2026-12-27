---
verdict: adopted
session: 632b3925-1f18-4ede-a963-fe4262ae8520
task: 210
id: coding-grader
title: Find a coding grader that runs without admin rights
status: done
rank: 34
waits_on: 
adopt_if: The grader gives the same counts in three runs on the practice problems, separates good from broken programs and needs no admin rights. If no safe route exists record not-adopted. gate-coding is then reported as unmeasured.
changed_by: 29b0edf4-2108-437c-bd8f-9aa97040d8f5
---
# Find a coding grader that runs without admin rights

## Goal

Make the eight reserved coding problems gradable on this PC. Docker is missing and installing it needs the owner's password.

## Plan

1. Read tools/discern/coding_grade.py and the runner's environment types. 2. Clone the runner and problems at the pinned commits into WSL as the normal user. 3. Try the runner's local environment first. Keep graded code away from private files and the network. 4. Add a Haiku path to coding.cjs beside the Codex one. 5. Calibrate with the four practice problems only. A known good program must pass and a broken one must fail, three times each. Never open the eight reserved problems. Do not use root or the owner's password.
