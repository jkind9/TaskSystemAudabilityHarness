---
id: "237"
title: Let Claude Code and Codex each lead and use the other as a helper
status: done
session: 01a2c6b4-bb20-7d43-b72f-a598427977eb
item: cross-routing
files:
  - docs/harness-investigation/build/cross-routing.md
created: 2026-12-30
---
# Let Claude Code and Codex each lead and use the other as a helper

## Goal

Balance usage between the two assistants and send each job to the most suitable model.

Adopt if: On a throwaway board Claude Code leads and hands one item to Codex, and Codex leads and hands one item to Claude Code. In both, the helper claims before it writes, the lead reruns the check, and the record names the model that really ran and its tokens. When one side is at its usage limit, the lead moves waiting items to the other and nothing is lost.

## Plan

1. Use what exists first: queue add --model and --lane, next --brief and next --model. 2. Write one short routing table: which kind of job goes to which model on each side, and what to do at a usage limit. 3. Test both directions with Haiku and Luna, which are the only approved helper models. 4. Ask the owner before any other model is used as a helper. 5. Keep it out of the build being compared with dev. Only a supported route may join workflow-build for testing. Record missing capabilities as inconclusive.

## Files

- docs/harness-investigation/build/cross-routing.md (+38 -0, 38 lines)

## Checked

- `Installed scratch CLI and node --test --test-name-pattern=shortages|handoff|meter tools/redesign/practice/grade.test.cjs -> both labels preserved drafts on separate paths. A shared path triggered a warning after claim. Offline groups passed.`
- verdict: inconclusive (adopt if: On a throwaway board Claude Code leads and hands one item to Codex, and Codex leads and hands one item to Claude Code. In both, the helper claims before it writes, the lead reruns the check, and the record names the model that really ran and its tokens. When one side is at its usage limit, the lead moves waiting items to the other and nothing is lost.); result docs/harness-investigation/build/cross-routing.md sha256 a19c2bca49ab; row in task_list/results.jsonl. Commit docs/harness-investigation/build/cross-routing.md with the work: an item that needs this result starts once it is committed
- cost: 5 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 1 in 912 words: same-opening "the"
- repo structure, begin → now: code files 321; lines 48,192; median length 100; 90th percentile length 296; over 400 lines 24; over 800 lines 4; deepest folder level 5; lines in repeated 6-line blocks 1,233; internal imports 412; import cycles 1; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)

## Left over

Require a separate Luna sign-in, isolated workers, approved caps, known allowances and verified usage in both directions.
