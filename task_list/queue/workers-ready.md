---
verdict: adopted
session: 458865af-8c39-43a9-8888-fd00ede82cb0
task: 259
id: workers-ready
title: Prove the test workers are isolated on this PC
status: done
rank: 5
waits_on: grader-file-probe:adopted
adopt_if: Both workers finish a harmless job. Every blocked path stays blocked. The good program passes and the broken one fails. Nothing outside the benchmark folders changes.
changed_by: 91b5b0a9-96e0-4fc2-9830-0e3ceb8fbffb
---
# Prove the test workers are isolated on this PC

## Goal

Can both workers run a harmless job here without reaching private files?

## Plan

1. Task 247 inspected another PC. On this PC C:/tmp/h6 holds Python and rg and the pinned client. WSL holds the pinned runner and catalog. WSL lacks ~/scbench/bin/uv and managed Python. 2. Provide those two in the benchmark folder only. Build the four trial versions. 3. Check the Windows launcher changes permissions only inside C:/tmp/h6. 4. Run one harmless job per worker. Check a readable control, four blocked paths, blocked network and correct grades for a good and a broken program. 5. Dry run both frozen builds. No model calls. Keep the eight reserved problems sealed.
