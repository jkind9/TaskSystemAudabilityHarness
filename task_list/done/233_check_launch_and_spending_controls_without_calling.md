---
id: "233"
title: Check launch and spending controls without calling a model
status: done
session: 01a2c6b4-bb20-7d43-b72f-a598427977eb
item: meter-preflight
files:
  - docs/harness-investigation/build/meter-preflight.md
created: 2026-12-30
---
# Check launch and spending controls without calling a model

## Goal

Can this PC enforce approved trial limits, or do its launchers only report costs after a run? Distinguish a missing tool from a missing meter. Zero model calls.

Adopt if: A repeatable offline check identifies which launches can stay within their limits and which require a repair or owner action. No spending or live changes.

## Plan

1. Inspect current local launchers, offline tool versions and authorised profiles without reading credentials, private conversations, hidden cases or changing settings. 2. Check existing spend tests and synthetic evidence for child, retry, quota and missing usage. 3. Identify the least expensive safe next step for each trial and hold unsupported launches.

## Files

- docs/harness-investigation/build/meter-preflight.md (+84 -0, 84 lines)

## Checked

- `node --test --test-name-pattern='a token cap|a run the service refuses|a stopped session|Codex tokens' tools/discern/tests/discern.test.cjs -> four passed. Node replay in the report -> overspend and incomplete usage allowed. Local paths and test -x -> pinned kit and grader absent.`
- verdict: adopted (adopt if: A repeatable offline check identifies which launches can stay within their limits and which require a repair or owner action. No spending or live changes.); result docs/harness-investigation/build/meter-preflight.md sha256 3158255ea78d; row in task_list/results.jsonl. Commit docs/harness-investigation/build/meter-preflight.md with the work: an item that needs this result starts once it is committed
- cost: 11 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 887 words
- repo structure, begin → now: code files 313 → 319; lines 47,070 → 47,733; median length 100; 90th percentile length 299; over 400 lines 24; over 800 lines 4; deepest folder level 5; lines in repeated 6-line blocks 1,227; internal imports 390 → 403; import cycles 1; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)
- also changed, not this task's: 7 files (not judged)

## Left over

Repair and rehearse the meter in practice-meter. Restore the pinned benchmark setup before authorised practice.
