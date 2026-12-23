---
verdict: adopted
session: 8c586c1e-ffd7-4921-bfd5-ca614ebb4d8a
task: 132
id: bench-coding
title: Bench: add public coding tasks to the same runner
status: done
rank: 4
waits_on: bench-arms
adopt_if: The saved submission gets its recorded score, the empty one passes no more than the checks already known to accept an empty submission, and a rehearsal loads all eight checkpoints.
changed_by: 8c586c1e-ffd7-4921-bfd5-ca614ebb4d8a
---
# Bench: add public coding tasks to the same runner

## Goal

Measure code as well as analysis, using SlopCodeBench as published. No worker runs in this item.

## Plan

1. Add checkpoints 1 and 2 of dag_execution, etl_pipeline, database_migration and file_backup as two-item queues, with their prompts unchanged. 2. Start Docker Desktop if it is installed; wait at most 3 minutes; stop it again after grading if this run started it. 3. Regrade one saved submission and one empty submission with the official grader. 4. Score code with checks/complexity.cjs, duplicate blocks and lines added. Write docs/harness-investigation/overnight-2026-12-23/bench-coding.md. If Docker will not start, close as inconclusive; screen-coding then reports code measures without correctness.
