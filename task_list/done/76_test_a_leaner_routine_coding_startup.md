---
id: "76"
title: Test a leaner routine-coding startup
status: done
session: 5ba21048-8211-43e3-8036-0ebfa32018cb
files:
  - follow-up/lean-startup/README.md
  - follow-up/lean-startup/attribution.cjs
  - follow-up/lean-startup/attribution.test.cjs
  - follow-up/lean-startup/profile.cjs
  - follow-up/lean-startup/probe.cjs
  - follow-up/lean-startup/results.json
  - follow-up/lean-startup/FINDINGS.md
  - follow-up/lean-startup/live.cjs
  - follow-up/lean-startup/lean-CLAUDE.md
created: 2026-11-29
---
# Test a leaner routine-coding startup

## Goal

Find out, with offline replays and a few small Haiku runs, whether a shorter routine-coding startup saves raw tokens without losing correctness or handover quality; change nothing in the harness.

## Plan

1. Attribute study-008 tokens to startup context, pre-edit actions and later requests. 2. Measure what each startup part costs and build lean profile variants outside the harness. 3. Run small matched Haiku probes and coding runs serially. 4. Research Claude Code context loading and prior work. 5. Report savings, reliability and trade-offs.

## Files

- follow-up/lean-startup/FINDINGS.md (+108 -0, 108 lines)
- follow-up/lean-startup/README.md (+36 -0, 36 lines)
- follow-up/lean-startup/attribution.cjs (+130 -0, 130 lines)
- follow-up/lean-startup/attribution.test.cjs (+51 -0, 51 lines)
- follow-up/lean-startup/lean-CLAUDE.md (+40 -0, 40 lines)
- follow-up/lean-startup/live.cjs (+138 -0, 138 lines)
- follow-up/lean-startup/profile.cjs (+138 -0, 138 lines)
- follow-up/lean-startup/results.json (+2020 -0, 2020 lines)

## Checked

- `node --test follow-up/lean-startup/attribution.test.cjs -> 4 pass, 0 fail; node follow-up/lean-startup/profile.cjs -> 10 offline profiles, deployed repeat within 28 bytes; node follow-up/lean-startup/live.cjs run 3 -> 6/6 Haiku cases passed 29/29 hidden checks, lean first request 5,580 tokens smaller, worker tokens per request -10.6%`
- cost: 63 min from begin to finish; Claude tokens priced as 952,728 input tokens (input ×1: 74; cache write ×1.25: 276,112, ×2: 0; cache read ×0.1: 4,131,840; output ×5: 38,866); 1 session
- tests the diff adds: follow-up/lean-startup/attribution.test.cjs::trace keeps one row per response with the largest count of each field, follow-up/lean-startup/attribution.test.cjs::dropping a record request saves its input plus what it added to each later request, follow-up/lean-startup/attribution.test.cjs::the probe labels instruction, hook and prompt blocks of the first message, follow-up/lean-startup/attribution.test.cjs::measure splits requests at the first edit and counts the actions before it
- new duplicate blocks: 0
- complexity share (functions over 10): 0.41 (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 4 in 2411 words: bold-labels "5 items", bold-labels "7 items", bold-labels "4 items", bold-labels "3 items"
- repo structure, begin → now: code files 494 → 772; lines 87,437 → 152,467; median length 98 → 117; 90th percentile length 444 → 510; over 400 lines 59 → 120; over 800 lines 13; deepest folder level 13; lines in repeated 6-line blocks 22,631 → 58,759; internal imports 489 → 650; import cycles 2; largest experiments/contract-tests/pinned/etl_pipeline/tests/test_checkpoint_3.py (2,166 lines); fullest folder harness/scripts/hooks (53 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)
- repo repetition counts matching lines across the checkout. The duplicate check needs 6 meaningful added lines in one run.

## Left over

Harness unchanged, as asked. Untested next levers: record bookkeeping in hooks, duplicate-block check exempting test files, shorter finish output, test-volume rule. Moving queue rules out of CLAUDE.md needs a queue-session test first. Runner copy and receipts stay in C:/tmp/h6/lean-startup-stage and C:/tmp/h6/lean-startup-runs.
