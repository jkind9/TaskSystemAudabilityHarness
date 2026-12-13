---
id: "07"
title: Keep plain English and simple complete code
status: done
session: 01a27174-790a-7123-9d0b-62652fc94ee5
item: n08-style
files:
  - study/style.cjs
  - study/style.test.cjs
  - harness/task-system/board-context.js
  - harness/task-system/tests/queue-fixture.js
created: 2026-12-13
---
# Keep plain English and simple complete code

## Goal

Test a short permanent cue, an ordinary repair and a revised queue decision. Add reviewer anchors and known bad examples. Keep the real caveat.

Adopt if: Gold examples distinguish unsupported clarity, needless layers and broken callers.

## Plan

1. Use ../../docs/harness-investigation/next-stage.md, item n08-style. Allow 25 minutes. 2. Work offline here only and add the discriminating control. 3. Check with node --test study/style.test.cjs plus the new regression. Record outcome and limits.

## Files

- study/style.cjs (+28 -0, 28 lines)
- study/style.test.cjs (+49 -0, 49 lines)

## Checked

- `node --test --test-timeout=120000 study/style.test.cjs -> exit 0`
- verdict: adopted (adopt if: Gold examples distinguish unsupported clarity, needless layers and broken callers.); result docs/tasks/checks/07.json sha256 6c7a02c067d6; row in docs/tasks/results.jsonl. Commit docs/tasks/checks/07.json with the work: an item that needs this result starts once it is committed
- cost: 0 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: study/style.test.cjs::reader key separates the material caveat from fluent unsupported claims on each surface, study/style.test.cjs::review the two callers before simplicity and repeat with a new default, study/style.test.cjs::a cue survives two revisions and context loss without reviving the old decision
- new duplicate blocks: 0
- complexity share (functions over 10): 0 (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 126 words
- repo structure, begin → now: code files 404 → 406; lines 55,998 → 56,075; median length 92 → 90; 90th percentile length 279; over 400 lines 25; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,757; internal imports 514 → 517; import cycles 3; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/tests/queue-fixture.js (by 24 files)

## Left over

Synthetic reviewer anchors only. No human comprehension, reading time or model response measured.
