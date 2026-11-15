---
id: "28"
title: Weekly check and token report for measuring Release 1
status: done
session: 2de9b7c8-83ae-4779-8174-edc0b2f7f55e
files:
  - tools/weekly-check.cjs
  - tools/token-report.cjs
  - tools/weekly-check-selftest.cjs
  - PLAN.md
  - FINDINGS.md
created: 2026-11-15
---
# Weekly check and token report for measuring Release 1

## Goal

One command prints the owner's weekly table from the journal, records, hook log, transcripts and git, with no model; it reproduces the plan's WACV baseline

## Plan

1. token-report.cjs: stream Claude transcripts and Codex session files for a repository and window; tokens per session and in turns after a stop refusal. 2. weekly-check.cjs: tasks begun, finished, adopted; finish refusals by reason; copy-ok list; undeclared files in records; stop refusals; gate refusals on .cjs/.mjs; commits; tokens per task. 3. Selftest on fixture data. 4. Real run with --until 2026-11-15T21:20 must give 192, 191, 12 (18), 33, 188.

## Files

- FINDINGS.md (+2 -1, 771 lines)
- PLAN.md (+5 -3, 431 lines)
- tools/token-report.cjs (+103 -0, 103 lines)
- tools/weekly-check-selftest.cjs (+74 -0, 74 lines)
- tools/weekly-check.cjs (+174 -0, 174 lines)

## Checked

- `node --test tools/weekly-check-selftest.cjs -> 1 pass (caught a copy-ok parse bug first); weekly-check.cjs on WACV to 2026-11-15T21:20 -> 192 begun, 191 finished, 12 adopted (18), 188 of 191 records, 11.1M median, 94.4 h gap, as the plan; 30 finish refusals vs 33 and 51,855 entries vs 50,636 by method; since R1.1 deploy -> 2 refusals, 0 repeats`
- cost: 9 min from begin to finish; Claude tokens 9,323,234 (fresh input 47,262, cache read 9,238,738, output 37,234; 1 session)
- new duplicate blocks: 0
- complexity share (functions over 10): 0.54 (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 702 words

## Left over

Replays R1-R3 and probes P1-P7 not built. The Release 1 week ends 22 November: run weekly-check.cjs --since 2026-11-15T22:40 then.
