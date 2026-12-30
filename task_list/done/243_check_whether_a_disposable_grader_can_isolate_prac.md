---
id: "243"
title: Check whether a disposable grader can isolate practice jobs
status: done
session: 01a2c6b4-bb20-7d43-b72f-a598427977eb
item: practice-isolation
files:
  - docs/harness-investigation/build/practice-isolation.md
created: 2026-12-30
---
# Check whether a disposable grader can isolate practice jobs

## Goal

Is the blocker an old packaged sandbox or the WSL host? Verify with a supported temporary build and harmless fixtures. No model or live input.

Adopt if: A harmless isolated rehearsal proves all required grading primitives work in a disposable directory. Hold real runs unless setup, isolation and allowance all pass.

## Plan

1. Check for a compatible official package or source from a trusted pinned distribution. Use a disposable non-privileged folder only. 2. If supported, check both required overlay options with a readable positive control and blocked protected dummy files, writes and network. 3. Record whether the host or missing tools prevent complete setup. No system changes, real inputs or live models.

## Files

- docs/harness-investigation/build/practice-isolation.md (+86 -0, 86 lines)

## Checked

- `Ubuntu Bash probe in practice-isolation.md -> mock isolation and host checks passed. sha256sum bwrap.deb bwrap -> both matched the report.`
- verdict: adopted (adopt if: A harmless isolated rehearsal proves all required grading primitives work in a disposable directory. Hold real runs unless setup, isolation and allowance all pass.); result docs/harness-investigation/build/practice-isolation.md sha256 ab1f7a4e1159; row in task_list/results.jsonl. Commit docs/harness-investigation/build/practice-isolation.md with the work: an item that needs this result starts once it is committed
- cost: 4 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 319 words
- repo structure, begin → now: code files 322; lines 48,294; median length 100; 90th percentile length 298; over 400 lines 24; over 800 lines 4; deepest folder level 5; lines in repeated 6-line blocks 1,233; internal imports 412; import cycles 1; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)

## Left over

Should live practice start from the mock alone? No. Actual worker isolation, kit and provider allowance remain unverified, so the lead held all four live studies.
