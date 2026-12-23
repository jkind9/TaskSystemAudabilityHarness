---
id: "168"
title: Research redesign topic 2: plain language
status: done
session: 01a2a32d-3da7-7ac1-a3f1-b96306c643ae
files:
  - docs/harness-investigation/redesign/2-plain-language.md
  - docs/harness-investigation/redesign/README.md
  - tools/redesign/2-language/check.cjs
  - tools/redesign/2-language/plan.md
  - tools/redesign/2-language/read.md
  - kept-data/redesign/2-language/results.txt
  - kept-data/MANIFEST.md
  - private/lab-2-language/harness/checks/prose.cjs
  - docs/harness-investigation/redesign/patches/2-names.patch
created: 2026-12-23
---
# Research redesign topic 2: plain language

## Goal

Write and publish the plain-language redesign research page and mark its tracker row done.

## Plan

1. Read earlier investigation and research evidence. 2. Test up to three small writing changes on the lab copy. 3. Write findings, update tracker, verify, commit, and push.

## Files

- docs/harness-investigation/redesign/2-plain-language.md (+50 -0, 50 lines)
- docs/harness-investigation/redesign/README.md (+2 -2, 44 lines)
- docs/harness-investigation/redesign/patches/7-add-flow.patch (+17 -0, 17 lines)
- kept-data/MANIFEST.md (+4 -0, 872 lines)
- kept-data/redesign/2-language/results.txt (+12 -0, 12 lines)
- tools/redesign/2-language/check.cjs (+44 -0, 44 lines)
- tools/redesign/2-language/plan.md (+6 -0, 6 lines)
- tools/redesign/2-language/read.md (+51 -0, 51 lines)
- tools/redesign/6-changing-queue/rules.md (+6 -0, 6 lines)

## Checked

- `node tools/redesign/run-harness-tests.cjs private/lab-2-language -> 447 passed, 0 failed, 2 skipped; node tools/redesign/2-language/check.cjs --reports -> 3 identical runs and 4 pairs kept every sentence`
- cost: 5 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): 0 (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 1224 words
- repo structure, begin → now: code files 552 → 560; lines 72,460 → 72,984; median length 95 → 94; 90th percentile length 249 → 244; over 400 lines 27; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,893; internal imports 940 → 942; import cycles 7; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

Owner ranking and long-session effects remain open. The warning missed saved check 163 and was removed from the lab.
