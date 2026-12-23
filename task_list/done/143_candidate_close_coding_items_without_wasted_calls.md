---
id: "143"
title: Candidate: close coding items without wasted calls
usage_receipt: da89865970558878592b4380573015385319e7dd7172d5e8ddea458f0d0b9ce3
status: done
session: 8c586c1e-ffd7-4921-bfd5-ca614ebb4d8a
item: cand-close
files:
  - docs/harness-investigation/overnight-2026-12-23/cand-close.md
  - FOUND_BUGS_FROM_LIVE_SESSIONS.md
created: 2026-12-23
---
# Candidate: close coding items without wasted calls

## Goal

Repair the two faults the coding screen exposed, then run the same coding problems again. About 12 million tokens and 35 minutes on Luna.

Adopt if: The suite passes, no finish is refused over .venv files, checks passed are no more than 5 points below fixed dev, and tokens per item are below the lean build's 1.19 million. Tokens against fixed dev are reported beside it. If it fails, the final run uses b05f3ad.

## Plan

1. Branch from the lean build in the clone. 2. File scan leaves out untracked files in Python environments and node_modules. 3. Guide step 5 and finish --help show closing, committing and claiming the next coding item in one command. 4. Regression tests for both, then the whole suite. 5. coding.cjs run --name night-coding-2 --arms 167ecf8,<new build>, then grade. Write docs/harness-investigation/overnight-2026-12-23/cand-close.md.

## Files

- FOUND_BUGS_FROM_LIVE_SESSIONS.md (+10 -0, 148 lines)
- docs/harness-investigation/overnight-2026-12-23/cand-close.md (+44 -0, 44 lines)

## Checked

- `suite of 49 test files in the clone -> 429 pass, 0 fail, 2 skipped; coding.cjs run and grade night-coding-2 -> checks passed 176 of 226 against 152, tokens 4.0 against 5.7 million, no refusal over .venv`
- verdict: adopted (adopt if: The suite passes, no finish is refused over .venv files, checks passed are no more than 5 points below fixed dev, and tokens per item are below the lean build's 1.19 million. Tokens against fixed dev are reported beside it. If it fails, the final run uses b05f3ad.); result docs/harness-investigation/overnight-2026-12-23/cand-close.md sha256 8cb715d88cf5; row in task_list/results.jsonl. Commit docs/harness-investigation/overnight-2026-12-23/cand-close.md with the work: an item that needs this result starts once it is committed
- cost: 26 min from begin to finish; Claude tokens priced as 306,254 input tokens (input ×1: 26; cache write ×1.25: 0, ×2: 34,909; cache read ×0.1: 1,892,345; output ×5: 9,435); 1 session
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 511 words
- repo structure, begin → now: code files 545; lines 71,994; median length 96; 90th percentile length 255; over 400 lines 27; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,893; internal imports 924; import cycles 7; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

The better check score rests on one weak fixed dev session. Installed dev has the .venv fault until the owner approves a release
