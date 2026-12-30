---
id: "241"
title: Verify the isolated coding practice setup on this PC
status: done
session: 01a2c6b4-bb20-7d43-b72f-a598427977eb
item: practice-setup
files:
  - docs/harness-investigation/build/practice-setup.md
created: 2026-12-30
---
# Verify the isolated coding practice setup on this PC

## Goal

Can the approved practice job start safely here? Separate missing local dependencies from unavailable distributions, isolation requirements and account limits. No model calls.

Adopt if: The exact pinned tools and practice inputs pass isolated non-model checks. Otherwise identify the first failed prerequisite and evidence without spending.

## Plan

1. Check Windows and WSL prerequisites against the pinned public versions. 2. Verify the exact package and source revisions are obtainable without reading reserved cases. Stage only verified tools in isolated private scratch where feasible. 3. Check whether practice-only rendering and containment are possible without changing shared permissions or profiles. Record reproducible gaps, do not change live settings.

## Files

- docs/harness-investigation/build/practice-setup.md (+53 -0, 53 lines)

## Checked

- `Node fs.existsSync found the worker Python and all four prompt files missing. npm SHA512, Study 6 executable SHA256 and uv SHA256 matched. Ubuntu sha256sum -c passed. dpkg-deb plus strings and grep found zero overlay flags and exited 1.`
- verdict: inconclusive (adopt if: The exact pinned tools and practice inputs pass isolated non-model checks. Otherwise identify the first failed prerequisite and evidence without spending.); result docs/harness-investigation/build/practice-setup.md sha256 3d2e21385371; row in task_list/results.jsonl. Commit docs/harness-investigation/build/practice-setup.md with the work: an item that needs this result starts once it is committed
- cost: 6 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 1 in 494 words: same-opening "the"
- repo structure, begin → now: code files 321 → 322; lines 48,235 → 48,294; median length 100; 90th percentile length 298; over 400 lines 24; over 800 lines 4; deepest folder level 5; lines in repeated 6-line blocks 1,233; internal imports 412; import cycles 1; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)
- also changed, not this task's: 4 files (not judged)

## Left over

Verify private worker paths and containment, practice-input-scope, a compatible isolated grader and provider allowance before practice.
