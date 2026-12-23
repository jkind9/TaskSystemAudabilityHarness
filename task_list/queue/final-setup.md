---
verdict: adopted
session: c5624bcd-7707-444d-99ee-e1f6bb7476bf
task: 158
id: final-setup
title: Final set-up: unseen tasks and coding problems
status: done
rank: 8
waits_on: next-freeze:adopted
adopt_if: All nine tasks and both problems load for every set-up, the answers are out of reach, and the choice was saved before any run.
changed_by: c5624bcd-7707-444d-99ee-e1f6bb7476bf
---
# Final set-up: unseen tasks and coding problems

## Goal

The final can run on work that no build was tuned on. No model.

## Plan

1. Prepare the held-back pool: C:/tmp/h6/discern/python/python.exe -X utf8 tools/discern/prepare.py private/discern practice held-back. Keep practice in the command, because it rewrites the index. Check that the published answers regrade. 2. Write a script that picks nine held-back tasks with a fixed seed, in three queues, with at least two clean tasks. Save the list in tools/discern/tasks.json. Do not read the tasks. 3. Add an option to run.cjs so queue mode can use that list. 4. Pick two unused SlopCodeBench problems with the same seed, among those with at least two steps that the grader image supports. Add them to coding.cjs and coding_grade.py. 5. Run the no-model checks for every set-up. 6. If the held-back tasks cannot be loaded here, use practice tasks outside the quick nine and label the final as seen. Write docs/harness-investigation/next-version/final-setup.md.
