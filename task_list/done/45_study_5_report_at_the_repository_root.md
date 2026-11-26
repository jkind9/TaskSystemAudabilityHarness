---
id: "45"
title: Study 5 report at the repository root
status: done
session: f37ac1f5-564a-4401-b857-ceba954f01d9
files:
  - STUDY-5-REPORT.md
  - STUDY-5-PLAN.md
  - FINDINGS.md
  - README.md
  - follow-up/study-005/README.md
  - follow-up/study-005/e2e/analysis5.cjs
  - follow-up/study-005/e2e/blind5.cjs
created: 2026-11-25
---
# Study 5 report at the repository root

## Goal

One report a reviewer can read cold: what was tested, every result with its evidence and limits, and the decision for each change

## Plan

1. Rescore every lane with the final graders. 2. Generate the tables. 3. Write STUDY-5-REPORT.md. 4. Point FINDINGS, README and the study README at it.

## Files

- FINDINGS.md (+1 -0, 837 lines)
- README.md (+2 -0, 285 lines)
- STUDY-5-REPORT.md (+250 -0, 250 lines)
- follow-up/study-005/README.md (+7 -1, 49 lines)
- follow-up/study-005/e2e/analysis5.cjs (+12 -0, 91 lines)
- follow-up/study-005/e2e/blind5.cjs (+4 -3, 35 lines)
- follow-up/study-005/results/analysis.json (+1540 -0, 1540 lines)
- follow-up/study-005/results/analysis.md (+158 -0, 158 lines)
- follow-up/study-005/results/blind/key-rounds1-3.json (+758 -0, 758 lines)
- follow-up/study-005/results/blind/key-rounds4-5.json (+506 -0, 506 lines)
- follow-up/study-005/results/blind/rounds1-3-scores1.json (+38 -0, 38 lines)
- follow-up/study-005/results/blind/rounds1-3-scores2.json (+38 -0, 38 lines)
- follow-up/study-005/results/blind/rounds1-3-scores3.json (+290 -0, 290 lines)
- follow-up/study-005/results/blind/rounds4-5-scores1.json (+38 -0, 38 lines)
- follow-up/study-005/results/blind/rounds4-5-scores2.json (+38 -0, 38 lines)
- follow-up/study-005/results/blind/summary.json (+309 -0, 309 lines)
- follow-up/study-005/results/brief-perf.json (+130 -0, 130 lines)
- follow-up/study-005/results/campaign.jsonl (+15 -0, 15 lines)
- follow-up/study-005/results/extras/code-A.json (+42 -0, 42 lines)
- follow-up/study-005/results/extras/code-A2.json (+42 -0, 42 lines)
- follow-up/study-005/results/extras/code-A3.json (+42 -0, 42 lines)
- follow-up/study-005/results/extras/code-B.json (+42 -0, 42 lines)
- follow-up/study-005/results/extras/code-B2.json (+42 -0, 42 lines)
- follow-up/study-005/results/extras/code-B3.json (+42 -0, 42 lines)
- follow-up/study-005/results/extras/code-C.json (+42 -0, 42 lines)
- follow-up/study-005/results/extras/code-C2.json (+42 -0, 42 lines)
- follow-up/study-005/results/extras/code-C3.json (+42 -0, 42 lines)
- follow-up/study-005/results/extras/goal-1.json (+171 -0, 171 lines)
- follow-up/study-005/results/extras/goal-2.json (+162 -0, 162 lines)
- follow-up/study-005/results/extras/goal-3.json (+155 -0, 155 lines)
- follow-up/study-005/results/extras/harness-A1.json (+178 -0, 178 lines)
- follow-up/study-005/results/extras/harness-A2.json (+166 -0, 166 lines)
- follow-up/study-005/results/extras/harness-A3.json (+163 -0, 163 lines)
- follow-up/study-005/results/extras/harness-D1.json (+163 -0, 163 lines)
- follow-up/study-005/results/extras/harness-E1.json (+165 -0, 165 lines)
- follow-up/study-005/results/extras/harness-E2.json (+163 -0, 163 lines)
- follow-up/study-005/results/extras/harness-E3.json (+164 -0, 164 lines)
- follow-up/study-005/results/extras/page-fidelity.json (+123 -0, 123 lines)
- follow-up/study-005/results/extras/page-readability.json (+214 -0, 214 lines)
- follow-up/study-005/results/extras/reseed-A1.json (+22 -0, 22 lines)
- follow-up/study-005/results/extras/reseed-A2.json (+22 -0, 22 lines)
- follow-up/study-005/results/extras/reseed-A3.json (+22 -0, 22 lines)
- follow-up/study-005/results/extras/reseed-D1.json (+22 -0, 22 lines)
- follow-up/study-005/results/extras/reseed-D2.json (+22 -0, 22 lines)
- follow-up/study-005/results/extras/reseed-D3.json (+22 -0, 22 lines)
- follow-up/study-005/results/pilot-campaign.jsonl (+1 -0, 1 lines)
- follow-up/study-005/results/scores/r01-A.json (+171 -0, 171 lines)
- follow-up/study-005/results/scores/r01-B.json (+173 -0, 173 lines)
- follow-up/study-005/results/scores/r01-C.json (+167 -0, 167 lines)
- follow-up/study-005/results/scores/r02-A.json (+173 -0, 173 lines)
- follow-up/study-005/results/scores/r02-B.json (+168 -0, 168 lines)
- follow-up/study-005/results/scores/r02-C.json (+176 -0, 176 lines)
- follow-up/study-005/results/scores/r03-A.json (+171 -0, 171 lines)
- follow-up/study-005/results/scores/r03-B.json (+180 -0, 180 lines)
- follow-up/study-005/results/scores/r03-C.json (+168 -0, 168 lines)
- follow-up/study-005/results/scores/r04-A.json (+172 -0, 172 lines)
- follow-up/study-005/results/scores/r04-B.json (+170 -0, 170 lines)
- follow-up/study-005/results/scores/r04-C.json (+168 -0, 168 lines)
- follow-up/study-005/results/scores/r05-A.json (+172 -0, 172 lines)
- follow-up/study-005/results/scores/r05-B.json (+181 -0, 181 lines)
- follow-up/study-005/results/scores/r05-C.json (+173 -0, 173 lines)

## Checked

- `node follow-up/study-005/e2e/analysis5.cjs over 15 study lanes, 9 coding runs, 6 re-seed runs and 10 comparison lanes -> follow-up/study-005/results/analysis.md (158 lines); every number in STUDY-5-REPORT.md traced to it; no pending placeholders`
- cost: 120 min from begin to finish; Claude tokens priced as 4,601,399 input tokens (input ×1: 106; cache write ×1.25: 137,858, ×2: 62,716; cache read ×0.1: 39,963,184; output ×5: 61,444); 1 session
- new duplicate blocks: 0
- complexity share (functions over 10): 0 (was 0)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 5 in 2496 words: bold-labels "8 items", bold-labels "4 items", bold-labels "3 items", bold-labels "3 items", bold-labels "6 items"
- repo structure, begin → now: code files 321; lines 46,459 → 46,472; median length 92; 90th percentile length 299; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,699; internal imports 326 → 328; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (52 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

Nothing is committed or merged; the owner decides. Before a merge: fix task.js queue --help (2 of 15 lanes failed on it) and the usage.js worktree count. HAIKU-HARNESS-BENCHMARK.md in this worktree is not from this session and was left alone.
