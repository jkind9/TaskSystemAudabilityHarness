---
verdict: adopted
session: 01a2c6b4-bb20-7d43-b72f-a598427977eb
task: 243
id: practice-isolation
title: Check whether a disposable grader can isolate practice jobs
status: done
rank: 15
waits_on: practice-setup,practice-input-scope:adopted
adopt_if: A harmless isolated rehearsal proves all required grading primitives work in a disposable directory. Hold real runs unless setup, isolation and allowance all pass.
changed_by: 01a2c6b4-bb20-7d43-b72f-a598427977eb
---
# Check whether a disposable grader can isolate practice jobs

## Goal

Is the blocker an old packaged sandbox or the WSL host? Verify with a supported temporary build and harmless fixtures. No model or live input.

## Plan

1. Check for a compatible official package or source from a trusted pinned distribution. Use a disposable non-privileged folder only. 2. If supported, check both required overlay options with a readable positive control and blocked protected dummy files, writes and network. 3. Record whether the host or missing tools prevent complete setup. No system changes, real inputs or live models.
