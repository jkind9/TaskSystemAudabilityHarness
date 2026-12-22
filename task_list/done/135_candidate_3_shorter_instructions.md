---
id: "135"
title: Candidate 3: shorter instructions
usage_receipt: 62fe580a92b66cc93a5d987a9e98a7b680eed3aa509a2b951aa6fa704cfd8146
status: done
session: 8c586c1e-ffd7-4921-bfd5-ca614ebb4d8a
item: cand-text
files:
  - private/candidate-overnight/harness/**
  - docs/harness-investigation/overnight-2026-12-23/cand-text.md
created: 2026-12-22
---
# Candidate 3: shorter instructions

## Goal

Send less text with every model call and keep every enforced rule.

Adopt if: Always-loaded text and the queue skill each shrink by at least 30% in bytes, no needed rule is lost, and the full suite passes.

## Plan

1. List each rule in AGENTS.md, CLAUDE.md, the queue skill and the plain-language file. Mark it enforced by a tool, needed, or repeated. 2. Remove repeats and text a tool already enforces with a clear message. 3. Move rare cases behind one link. 4. A test checks that each needed rule still appears once. Write docs/harness-investigation/overnight-2026-12-23/cand-text.md with the before and after list.

## Files

- docs/harness-investigation/overnight-2026-12-23/cand-text.md (+20 -0, 20 lines)

## Checked

- `byte counts -> loaded text 3,926 against 7,205, queue guide 5,253 against 10,504; full suite -> 427 pass, 0 fail, 2 skipped; run.cjs check codex and claude b05f3ad -> queue of three completed`
- verdict: adopted (adopt if: Always-loaded text and the queue skill each shrink by at least 30% in bytes, no needed rule is lost, and the full suite passes.); result docs/harness-investigation/overnight-2026-12-23/cand-text.md sha256 006b604dbf0c; row in task_list/results.jsonl. Commit docs/harness-investigation/overnight-2026-12-23/cand-text.md with the work: an item that needs this result starts once it is committed
- cost: 3 min from begin to finish; Claude tokens priced as 419,927 input tokens (input ×1: 12; cache write ×1.25: 0, ×2: 30,084; cache read ×0.1: 3,113,067; output ×5: 9,688); 1 session
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 298 words
- repo structure, begin → now: code files 545; lines 71,978; median length 96; 90th percentile length 255; over 400 lines 27; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,893; internal imports 924; import cycles 7; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

Whether workers still follow the shorter text is tested live in screen-lean.
