---
verdict: inconclusive
session: 01a2c71b-7604-76a0-9648-eec90aa27a35
task: 247
id: practice-workers
title: Verify actual Windows and WSL practice workers in isolation
status: done
rank: 17
waits_on: practice-setup,practice-input-scope:adopted,practice-isolation:adopted,practice-compat:adopted
adopt_if: Both actual workers and the grader pass independent cold checks. No shared changes or private leaks. A mock or absent kit leaves the study held.
changed_by: 01a2c6b4-bb20-7d43-b72f-a598427977eb
---
# Verify actual Windows and WSL practice workers in isolation

## Goal

Can both actual entry points run safely on a disposable setup after the mock passed?

## Plan

1. Zero benchmark calls. Run python -B tools/discern/test_practice_render.py -v. Follow practice-setup and practice-isolation to stage pinned tools privately. Stop before shared permission, profile or installed changes. 2. Use only python tools/discern/coding_grade.py render-practice <private-folder> under the pinned environment. Verify four prompts across file_backup and etl_pipeline only. Keep all eight reserved problems sealed. 3. Exercise both workers with harmless jobs. Check readable controls, blocked protected paths and network, permitted writes, original bytes and actual grader behaviour. Save safe commands, pins and exits.
