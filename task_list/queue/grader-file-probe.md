---
verdict: adopted
session: 458865af-8c39-43a9-8888-fd00ede82cb0
task: 258
id: grader-file-probe
title: Check file access correctly in the offline grader probe
status: done
rank: 4
waits_on: practice-workers
adopt_if: A readable dummy file cannot be reported blocked. All required controls and denied cases are classified correctly. A missing control or unexpected access fails the check. No actual worker clearance.
changed_by: 01a2c71b-7604-76a0-9648-eec90aa27a35
---
# Check file access correctly in the offline grader probe

## Goal

Can the reachability check distinguish a readable regular file from a protected one without inspecting private contents?

## Plan

1. Reproduce the false block with a readable dummy file. Compare to a readable directory, absent object and denied read. 2. Correct the research probe only, with no external network calls during tests. Preserve pinned grading, existing path protections and historical evidence. 3. Run python -B tools/discern/test_practice_render.py -v and the new isolated test. No model calls, installs or actual grading.
