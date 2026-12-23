---
id: "126"
title: Rebuild the dashboard around the 21 December decision rule and prove it on dummy data
usage_receipt: ecf372e3c2c0cbce4c68b5c2a8a8b0b36dc46df27a1684ee12c1a8587ceb5b93
status: done
session: 4127cc0d-462d-415f-84ad-471e58150e4f
files:
  - docs/benchmark-viewer-plan.md
  - tools/benchmark-viewer/decision.cjs
  - tools/benchmark-viewer/summary.cjs
  - tools/benchmark-viewer/demo.cjs
  - tools/benchmark-viewer/snapshot.cjs
  - tools/benchmark-viewer/explain.cjs
  - tools/benchmark-viewer/serve.cjs
  - tools/benchmark-viewer/query.cjs
  - tools/benchmark-viewer/README.md
  - tools/benchmark-viewer/public/names.js
  - tools/benchmark-viewer/public/overview.js
  - tools/benchmark-viewer/public/views.js
  - tools/benchmark-viewer/public/app.js
  - tools/benchmark-viewer/public/inspect.js
  - tools/benchmark-viewer/public/performance.js
  - tools/benchmark-viewer/public/lab.js
  - tools/benchmark-viewer/public/index.html
  - tools/benchmark-viewer/public/style.css
  - tools/benchmark-viewer/tests/browser.cjs
  - tools/benchmark-viewer/tests/summary.test.cjs
  - tools/benchmark-viewer/tests/decision.test.cjs
  - tools/benchmark-viewer/tests/server.test.cjs
  - README.md
created: 2026-12-21
---
# Rebuild the dashboard around the 21 December decision rule and prove it on dummy data

## Goal

One page answers whether to adopt the candidate, how sure we are and what to look at next, in plain words and pictures

## Plan

1. Rewrite the dashboard plan. 2. Calculate the decision rule once for page and command line. 3. Dummy runs in the new task format. 4. Four pages with questions as headings, plainer evidence window. 5. Test every page on dummy data and the real closed run, then launch.

## Files

- docs/benchmark-dashboard.md (+1 -1, 56 lines)
- docs/benchmark-viewer-plan.md (+95 -266, 142 lines)
- tools/benchmark-viewer/README.md (+32 -20, 119 lines)
- tools/benchmark-viewer/decision.cjs (+51 -0, 51 lines)
- tools/benchmark-viewer/demo.cjs (+56 -3, 138 lines)
- tools/benchmark-viewer/explain.cjs (+1 -1, 162 lines)
- tools/benchmark-viewer/public/app.js (+14 -13, 198 lines)
- tools/benchmark-viewer/public/index.html (+3 -2, 33 lines)
- tools/benchmark-viewer/public/inspect.js (+54 -42, 195 lines)
- tools/benchmark-viewer/public/lab.js (+1 -1, 132 lines)
- tools/benchmark-viewer/public/names.js (+15 -3, 23 lines)
- tools/benchmark-viewer/public/overview.js (+82 -8, 150 lines)
- tools/benchmark-viewer/public/performance.js (+13 -13, 115 lines)
- tools/benchmark-viewer/public/style.css (+47 -2, 204 lines)
- tools/benchmark-viewer/public/views.js (+21 -12, 148 lines)
- tools/benchmark-viewer/screens/charts.png (+0 -0, 0 lines)
- tools/benchmark-viewer/screens/decision.png (+0 -0, 0 lines)
- tools/benchmark-viewer/screens/evidence.png (+0 -0, 0 lines)
- tools/benchmark-viewer/screens/history.png (+0 -0, 0 lines)
- tools/benchmark-viewer/screens/mobile.png (+0 -0, 0 lines)
- tools/benchmark-viewer/screens/overview.png (+0 -0, 0 lines)
- tools/benchmark-viewer/screens/pairs.png (+0 -0, 0 lines)
- tools/benchmark-viewer/screens/past-runs.png (+0 -0, 0 lines)
- tools/benchmark-viewer/screens/playground.png (+0 -0, 0 lines)
- tools/benchmark-viewer/screens/status.png (+0 -0, 0 lines)
- tools/benchmark-viewer/screens/timeline.png (+0 -0, 0 lines)
- tools/benchmark-viewer/serve.cjs (+1 -1, 119 lines)
- tools/benchmark-viewer/snapshot.cjs (+15 -5, 136 lines)
- tools/benchmark-viewer/summary.cjs (+27 -10, 136 lines)
- tools/benchmark-viewer/tests/browser.cjs (+33 -28, 142 lines)
- tools/benchmark-viewer/tests/decision.test.cjs (+70 -0, 70 lines)
- tools/benchmark-viewer/tests/summary.test.cjs (+3 -2, 43 lines)

## Checked

- `node --test viewer tests -> 30 of 30 pass (extract test run from PowerShell); browser.cjs, compat.cjs and rehearse.cjs pass; every page opened on three dummy runs and the closed run at 1366 and 390 px with no script errors; closed run still shows 13 to 10 of 33 and 12 to 14 of 32`
- cost: 7 min from begin to finish; Claude tokens priced as 886,813 input tokens (input ×1: 26; cache write ×1.25: 0, ×2: 102,514; cache read ×0.1: 4,517,888; output ×5: 45,994); 1 session
- tests the diff adds: tools/benchmark-viewer/tests/decision.test.cjs::every limit met gives the owner a candidate to decide on, tools/benchmark-viewer/tests/decision.test.cjs::too few pairs, a running case or a practice stage cannot decide, tools/benchmark-viewer/tests/decision.test.cjs::a gain under 20 points is inconclusive and a clear fall is a no, tools/benchmark-viewer/tests/decision.test.cjs::each other limit can stop adoption on its own, tools/benchmark-viewer/tests/decision.test.cjs::missing readings stay unknown and never count as met, tools/benchmark-viewer/tests/decision.test.cjs::the interval narrows with more pairs and covers the measured change, tools/benchmark-viewer/tests/decision.test.cjs::dummy runs reach their intended headlines and agree with the agent report, tools/benchmark-viewer/tests/decision.test.cjs::a broken field-measure file is reported and hides only that section
- new duplicate blocks: 0
- complexity share (functions over 10): 0.79 (was 0.79)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 3 in 1625 words: same-opening "the", same-opening "the", same-opening "the"
- repo structure, begin → now: code files 526 → 528; lines 69,612 → 69,927; median length 94; 90th percentile length 263; over 400 lines 27; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,868; internal imports 894 → 899; import cycles 7; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

Nothing committed. README.md lines 330 and 336 still use old page names and link the removed screens/performance.png; task 125 holds that file. No runner writes the new format yet.
